begin;
create table public.yixi_consultations(
 id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade,
 conversation_id uuid not null, asked_at timestamptz not null default now(),
 question text not null check(char_length(question) between 1 and 1200),
 answer text not null default '' check(char_length(answer)<=12000),
 status text not null default 'pending' check(status in ('pending','answered','offline','failed')),
 mode text, model text, hex text, updated_at timestamptz not null default now()
);
create index yixi_consultations_owner_time on public.yixi_consultations(user_id,asked_at desc,id desc);
alter table public.yixi_consultations enable row level security;
create policy "member reads own questions" on public.yixi_consultations for select to authenticated using((select auth.uid())=user_id);
create policy "member inserts own questions" on public.yixi_consultations for insert to authenticated with check((select auth.uid())=user_id);
create policy "member updates own questions" on public.yixi_consultations for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
revoke all on public.yixi_consultations from anon;
grant select,insert,update on public.yixi_consultations to authenticated;
-- Migrate existing immutable question/answer records without inventing user IDs.
insert into public.yixi_consultations(id,user_id,conversation_id,asked_at,question,answer,status,mode,model,hex)
select md5(s.user_id::text||e.value::text)::uuid,s.user_id,md5(s.user_id::text||e.value::text)::uuid,
 coalesce(nullif(e.value->>'day','')::date::timestamptz,s.updated_at),left(e.value->>'question',1200),left(coalesce(e.value->>'answer',''),12000),
 case when e.value->>'mode'='offline' then 'offline' else 'answered' end,e.value->>'mode',e.value->>'model',e.value->>'hex'
from public.yixi_member_saves s cross join lateral jsonb_array_elements(coalesce(s.progress->'consultations','[]')) e(value)
where coalesce(e.value->>'question','')<>'' on conflict(id) do nothing;
create function public.yixi_upsert_consultation(p_entry jsonb) returns void language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); entry_id uuid; conversation uuid;
begin
 if uid is null then raise exception 'Please sign in' using errcode='42501'; end if;
 entry_id:=coalesce(nullif(p_entry->>'id','')::uuid,md5(uid::text||p_entry::text)::uuid);
 conversation:=coalesce(nullif(p_entry->>'conversationId','')::uuid,entry_id);
 insert into public.yixi_consultations(id,user_id,conversation_id,asked_at,question,answer,status,mode,model,hex)
 values(entry_id,uid,conversation,coalesce(nullif(p_entry->>'askedAt','')::timestamptz,nullif(p_entry->>'day','')::date::timestamptz,now()),p_entry->>'question',coalesce(p_entry->>'answer',''),coalesce(p_entry->>'status',case when p_entry->>'mode'='offline' then 'offline' else 'answered' end),p_entry->>'mode',p_entry->>'model',p_entry->>'hex')
 on conflict(id) do update set answer=excluded.answer,status=excluded.status,mode=excluded.mode,model=excluded.model,hex=excluded.hex,updated_at=now()
 where public.yixi_consultations.user_id=uid;
end;$$;
create function public.yixi_consultation_history(p_search text default '',p_before timestamptz default null,p_before_id uuid default null,p_limit integer default 30)
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(t) order by t.asked_at desc,t.id desc),'[]'::jsonb) from (
 select id,conversation_id,asked_at,question,answer,status,mode,model,hex from public.yixi_consultations
 where user_id=(select auth.uid()) and (coalesce(p_search,'')='' or position(lower(p_search) in lower(question||' '||answer))>0)
 and (p_before is null or asked_at<p_before or (asked_at=p_before and p_before_id is not null and id<p_before_id))
 order by asked_at desc,id desc limit greatest(1,least(coalesce(p_limit,30),50))) t;
$$;
create or replace function public.yixi_load_member_data() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('member',to_jsonb(p)-'user_id','progress',(s.progress-'consultations')||jsonb_build_object('consultations',(
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'conversationId',t.conversation_id,'askedAt',t.asked_at,'question',t.question,'answer',t.answer,'status',t.status,'mode',t.mode,'model',t.model,'hex',t.hex) order by t.asked_at,t.id),'[]'::jsonb) from (select * from public.yixi_consultations where user_id=(select auth.uid()) order by asked_at desc,id desc limit 30) t
 )),'revision',s.revision) from public.yixi_member_profiles p join public.yixi_member_saves s using(user_id) where p.user_id=(select auth.uid());
$$;
create or replace function public.yixi_save_member_data(p_member jsonb,p_progress jsonb,p_expected_revision bigint) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); current_revision bigint; next_revision bigint; entry jsonb;
begin
 if uid is null then raise exception 'Please sign in' using errcode='42501'; end if;
 if jsonb_typeof(p_member)<>'object' or jsonb_typeof(p_progress)<>'object' then raise exception 'Invalid save format' using errcode='22023'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text,0));
 select revision into current_revision from public.yixi_member_saves where user_id=uid;
 current_revision:=coalesce(current_revision,0);
 if p_expected_revision is distinct from current_revision then raise exception 'Cloud save changed on another device' using errcode='40001'; end if;
 next_revision:=current_revision+1;
 insert into public.yixi_member_profiles(user_id,display_name,birth_date,birth_time,gender,time_certainty,avatar,tutorial_version)
 values(uid,coalesce(p_member->>'display_name',''),nullif(p_member->>'birth_date','')::date,nullif(p_member->>'birth_time','')::smallint,nullif(p_member->>'gender',''),coalesce(p_member->>'time_certainty','unspecified'),coalesce(p_member->'avatar','{}'),coalesce((p_member->>'tutorial_version')::integer,0))
 on conflict(user_id) do update set display_name=excluded.display_name,birth_date=excluded.birth_date,birth_time=excluded.birth_time,gender=excluded.gender,time_certainty=excluded.time_certainty,avatar=excluded.avatar,tutorial_version=excluded.tutorial_version,updated_at=now();
 for entry in select value from jsonb_array_elements(coalesce(p_progress->'consultations','[]')) loop
 if coalesce(entry->>'question','')<>'' then perform public.yixi_upsert_consultation(entry); end if;
 end loop;
 insert into public.yixi_member_saves(user_id,progress,revision) values(uid,p_progress-'consultations',next_revision)
 on conflict(user_id) do update set progress=excluded.progress,revision=excluded.revision,updated_at=now();
 return jsonb_build_object('revision',next_revision);
end;$$;
revoke all on function public.yixi_upsert_consultation(jsonb),public.yixi_consultation_history(text,timestamptz,uuid,integer) from public,anon;
grant execute on function public.yixi_upsert_consultation(jsonb),public.yixi_consultation_history(text,timestamptz,uuid,integer) to authenticated;
commit;
