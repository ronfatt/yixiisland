create schema if not exists yixi_grove;
revoke all on schema yixi_grove from public, anon, authenticated;
create table yixi_grove.trees (
 id uuid primary key default gen_random_uuid(), growth integer not null default 0
);
create table yixi_grove.gardeners (
 user_id uuid primary key references auth.users on delete cascade,
 tree_id uuid not null references yixi_grove.trees, watered date
);
create index on yixi_grove.gardeners(tree_id);
alter table yixi_grove.trees enable row level security;
alter table yixi_grove.gardeners enable row level security;
create function public.yixi_tend_tree(action text, invitation uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); tid uuid; n integer; today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
 if uid is null then raise exception 'Login required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select tree_id into tid from yixi_grove.gardeners where user_id=uid;
 if tid is null and action='plant' then
   insert into yixi_grove.trees default values returning id into tid;
   insert into yixi_grove.gardeners values(uid,tid,null);
 elsif tid is null and action='join' then
   select id into tid from yixi_grove.trees where id=invitation for update;
   select count(*) into n from yixi_grove.gardeners where tree_id=tid;
   if tid is null or n<>1 then raise exception 'Invitation unavailable'; end if;
   insert into yixi_grove.gardeners values(uid,tid,null);
 end if;
 if tid is null then return null; end if;
 if action='water' then
   update yixi_grove.gardeners set watered=today where user_id=uid and watered is distinct from today;
   if found then update yixi_grove.trees set growth=growth+1 where id=tid; end if;
 end if;
 return (select jsonb_build_object('code',t.id,'growth',growth,'people',(select count(*) from yixi_grove.gardeners where tree_id=tid),'watered',coalesce(g.watered=today,false))
 from yixi_grove.trees t join yixi_grove.gardeners g on g.tree_id=t.id where g.user_id=uid);
end $$;
revoke all on function public.yixi_tend_tree(text,uuid) from public,anon;
grant execute on function public.yixi_tend_tree(text,uuid) to authenticated;
