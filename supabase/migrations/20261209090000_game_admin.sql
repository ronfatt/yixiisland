begin;
create schema if not exists game_admin_private;
revoke all on schema game_admin_private from public,anon,authenticated;
create table game_admin_private.operators (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check(role in ('owner','admin')), active boolean not null default true,
 created_at timestamptz not null default now()
);
create table game_admin_private.games (
 id text primary key check(id ~ '^[a-z0-9-]{1,60}$'), name text not null,
 website text not null, analytics_project_id text, enabled boolean not null default true,
 adapter text not null default 'unconnected', created_at timestamptz not null default now()
);
create table game_admin_private.memberships (
 game_id text not null references game_admin_private.games(id),
 user_id uuid not null references auth.users(id) on delete cascade,
 joined_at timestamptz not null default now(),is_test boolean not null default false,
 primary key(game_id,user_id)
);
create index game_members_joined on game_admin_private.memberships(game_id,joined_at desc,user_id);
create table game_admin_private.audit_log (
 id bigint generated always as identity primary key, actor_id uuid not null,
 action text not null,game_id text,subject_id uuid,created_at timestamptz not null default now()
);
create index game_admin_audit_time on game_admin_private.audit_log(created_at desc);
alter table game_admin_private.operators enable row level security;
alter table game_admin_private.games enable row level security;
alter table game_admin_private.memberships enable row level security;
alter table game_admin_private.audit_log enable row level security;
insert into game_admin_private.games(id,name,website,analytics_project_id,adapter)
values('yixiisland','易玺小岛','https://www.yxisland.online','prj_dX35R5GYbYjf9M0Ktcm3MSvMsEQ3','yixi');
insert into game_admin_private.memberships(game_id,user_id,joined_at,is_test)
select 'yixiisland',id,coalesce(created_at,now()),coalesce(email like '%@example.invalid',false) from auth.users;
create function game_admin_private.register_yixi_member() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into game_admin_private.memberships(game_id,user_id,joined_at,is_test)
values('yixiisland',new.id,coalesce(new.created_at,now()),coalesce(new.email like '%@example.invalid',false)) on conflict do nothing;return new;end;$$;
revoke all on function game_admin_private.register_yixi_member() from public,anon,authenticated;
create trigger register_yixi_admin_membership after insert on auth.users for each row execute function game_admin_private.register_yixi_member();
create function game_admin_private.require_operator(p_game text default null) returns uuid language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); sid text:=auth.jwt()->>'session_id';
begin
 if uid is null or not exists(select 1 from game_admin_private.operators a join auth.users u on u.id=a.user_id where a.user_id=uid and a.active and (u.banned_until is null or u.banned_until<now())) then raise exception 'Administrator access required' using errcode='42501';end if;
 if sid is null or not exists(select 1 from auth.sessions s where s.id::text=sid and s.user_id=uid and (s.not_after is null or s.not_after>now())) then raise exception 'Please sign in again' using errcode='42501';end if;
 if p_game is not null and not exists(select 1 from game_admin_private.games g where g.id=p_game and g.enabled) then raise exception 'Game is unavailable' using errcode='42501';end if;
 return uid;
end;$$;
revoke all on function game_admin_private.require_operator(text) from public,anon,authenticated;
create function public.game_admin_context() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=game_admin_private.require_operator();begin
 return jsonb_build_object('role',(select role from game_admin_private.operators where user_id=uid),'games',coalesce((select jsonb_agg(to_jsonb(g) order by created_at) from game_admin_private.games g where enabled),'[]'::jsonb));end;$$;
create function public.game_admin_overview(p_game text,p_days integer default 30,p_include_test boolean default false) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=game_admin_private.require_operator(p_game); start_day date:=(now() at time zone 'Asia/Kuala_Lumpur')::date-least(greatest(p_days,1),90)+1; since_at timestamptz; result jsonb;
begin
 since_at:=start_day::timestamp at time zone 'Asia/Kuala_Lumpur';
 select jsonb_build_object('members',(select count(*) from game_admin_private.memberships where game_id=p_game and (p_include_test or not is_test)),
 'new_members',(select count(*) from game_admin_private.memberships where game_id=p_game and (p_include_test or not is_test) and joined_at>=since_at),
 'profiles',(select count(*) from public.yixi_member_profiles p join game_admin_private.memberships m on m.user_id=p.user_id where m.game_id=p_game and (p_include_test or not m.is_test) and p.birth_date is not null and p_game='yixiisland'),
 'active_members',(select count(*) from auth.users u join game_admin_private.memberships m on m.user_id=u.id where m.game_id=p_game and (p_include_test or not m.is_test) and u.last_sign_in_at>=since_at),
 'consultations',(select count(*) from public.yixi_consultations c join game_admin_private.memberships m on m.user_id=c.user_id where m.game_id=p_game and (p_include_test or not m.is_test) and c.asked_at>=since_at and p_game='yixiisland'),
 'daily',coalesce((select jsonb_agg(jsonb_build_object('date',d.day::date,'registrations',(select count(*) from game_admin_private.memberships m where m.game_id=p_game and (p_include_test or not m.is_test) and (m.joined_at at time zone 'Asia/Kuala_Lumpur')::date=d.day::date)) order by d.day) from generate_series(start_day::timestamp,(now() at time zone 'Asia/Kuala_Lumpur')::date::timestamp,interval '1 day') d(day)),'[]'::jsonb)) into result;
 return result;
end;$$;
create function public.game_admin_members(p_game text,p_search text default '',p_offset integer default 0,p_limit integer default 25,p_include_test boolean default false) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=game_admin_private.require_operator(p_game); term text:=lower(left(trim(coalesce(p_search,'')),100)); result jsonb;
begin
 insert into game_admin_private.audit_log(actor_id,action,game_id) values(uid,'member_list',p_game);
 with filtered as(select u.id,u.email,u.created_at,u.last_sign_in_at,p.display_name,p.birth_date is not null as profile_complete,m.is_test,s.progress->>'language' as language from game_admin_private.memberships m join auth.users u on u.id=m.user_id left join public.yixi_member_profiles p on p.user_id=u.id and p_game='yixiisland' left join public.yixi_member_saves s on s.user_id=u.id and p_game='yixiisland' where m.game_id=p_game and (p_include_test or not m.is_test) and (term='' or position(term in lower(coalesce(u.email,'')))>0 or position(term in lower(coalesce(p.display_name,'')))>0)),
 page as(select * from filtered order by created_at desc,id limit least(greatest(p_limit,1),50) offset greatest(p_offset,0))
 select jsonb_build_object('total',(select count(*) from filtered),'members',coalesce((select jsonb_agg(to_jsonb(page)) from page),'[]'::jsonb)) into result;return result;
end;$$;
create function public.game_admin_member_detail(p_game text,p_user uuid) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=game_admin_private.require_operator(p_game); result jsonb;
begin
 if not exists(select 1 from game_admin_private.memberships where game_id=p_game and user_id=p_user) then raise exception 'Member not found' using errcode='P0002';end if;
 insert into game_admin_private.audit_log(actor_id,action,game_id,subject_id) values(uid,'member_detail',p_game,p_user);
 select jsonb_build_object('account',jsonb_build_object('id',u.id,'email',u.email,'created_at',u.created_at,'last_sign_in_at',u.last_sign_in_at,'banned_until',u.banned_until),'profile',to_jsonb(p)-'user_id','progress',coalesce(s.progress,'{}'::jsonb),'revision',s.revision,'updated_at',s.updated_at,'consultation_count',(select count(*) from public.yixi_consultations c where c.user_id=p_user and p_game='yixiisland')) into result
 from auth.users u left join public.yixi_member_profiles p on p.user_id=u.id and p_game='yixiisland' left join public.yixi_member_saves s on s.user_id=u.id and p_game='yixiisland' where u.id=p_user;return result;
end;$$;
create function public.game_admin_consultations(p_game text,p_user uuid,p_before timestamptz default null,p_before_id uuid default null,p_limit integer default 20) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=game_admin_private.require_operator(p_game); result jsonb;
begin
 if p_game<>'yixiisland' or not exists(select 1 from game_admin_private.memberships where game_id=p_game and user_id=p_user) then raise exception 'Member not found' using errcode='P0002';end if;
 insert into game_admin_private.audit_log(actor_id,action,game_id,subject_id) values(uid,'member_conversations',p_game,p_user);
 select coalesce(jsonb_agg(to_jsonb(c)),'[]'::jsonb) into result from (select id,asked_at,question,answer,status from public.yixi_consultations where user_id=p_user and (p_before is null or (asked_at,id)<(p_before,coalesce(p_before_id,'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid))) order by asked_at desc,id desc limit least(greatest(p_limit,1),50)) c;return result;
end;$$;
revoke all on function public.game_admin_context() from public,anon;
revoke all on function public.game_admin_overview(text,integer,boolean) from public,anon;
revoke all on function public.game_admin_members(text,text,integer,integer,boolean) from public,anon;
revoke all on function public.game_admin_member_detail(text,uuid) from public,anon;
revoke all on function public.game_admin_consultations(text,uuid,timestamptz,uuid,integer) from public,anon;
grant execute on function public.game_admin_context(),public.game_admin_overview(text,integer,boolean),public.game_admin_members(text,text,integer,integer,boolean),public.game_admin_member_detail(text,uuid),public.game_admin_consultations(text,uuid,timestamptz,uuid,integer) to authenticated;
commit;
