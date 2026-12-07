begin;
create table public.yixi_member_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '' check (char_length(display_name)<=24),
 birth_date date check (birth_date between date '1901-01-01' and date '2100-12-31'),
 birth_time smallint check (birth_time between 0 and 12),
 gender text check (gender in ('男','女')),
 time_certainty text not null default 'unspecified' check(time_certainty in ('certain','approximate','unknown','unspecified')),
 avatar jsonb not null default '{}' check(jsonb_typeof(avatar)='object'),
 tutorial_version integer not null default 0 check(tutorial_version>=0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.yixi_member_saves (
 user_id uuid primary key references auth.users(id) on delete cascade,
 progress jsonb not null default '{}' check(jsonb_typeof(progress)='object' and pg_column_size(progress)<=2097152),
 revision bigint not null default 1 check(revision>0),
 updated_at timestamptz not null default now()
);
alter table public.yixi_member_profiles enable row level security;
alter table public.yixi_member_saves enable row level security;
create policy "member reads own profile" on public.yixi_member_profiles for select to authenticated using((select auth.uid())=user_id);
create policy "member inserts own profile" on public.yixi_member_profiles for insert to authenticated with check((select auth.uid())=user_id);
create policy "member updates own profile" on public.yixi_member_profiles for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
create policy "member reads own save" on public.yixi_member_saves for select to authenticated using((select auth.uid())=user_id);
create policy "member inserts own save" on public.yixi_member_saves for insert to authenticated with check((select auth.uid())=user_id);
create policy "member updates own save" on public.yixi_member_saves for update to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
revoke all on public.yixi_member_profiles,public.yixi_member_saves from anon;
grant select,insert,update on public.yixi_member_profiles,public.yixi_member_saves to authenticated;
create function public.yixi_load_member_data() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('member',to_jsonb(p)-'user_id','progress',s.progress,'revision',s.revision)
 from public.yixi_member_profiles p join public.yixi_member_saves s using(user_id)
 where p.user_id=(select auth.uid());
$$;
create function public.yixi_save_member_data(p_member jsonb,p_progress jsonb,p_expected_revision bigint) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); current_revision bigint; next_revision bigint;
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
 insert into public.yixi_member_saves(user_id,progress,revision) values(uid,p_progress,next_revision)
 on conflict(user_id) do update set progress=excluded.progress,revision=excluded.revision,updated_at=now();
 return jsonb_build_object('revision',next_revision);
end;
$$;
revoke all on function public.yixi_load_member_data(),public.yixi_save_member_data(jsonb,jsonb,bigint) from public,anon;
grant execute on function public.yixi_load_member_data(),public.yixi_save_member_data(jsonb,jsonb,bigint) to authenticated;
commit;
