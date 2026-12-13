create table yixi_grove.milestones (
 member uuid not null references auth.users on delete cascade,
 kind text not null, day date not null, primary key(member,kind,day)
);
alter table yixi_grove.milestones enable row level security;
create function yixi_grove.log_pair() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into yixi_grove.milestones
 select user_id,'invited',(now() at time zone 'UTC')::date from yixi_grove.gardeners
 where tree_id=new.tree_id and user_id<>new.user_id on conflict do nothing;
 return new;
end $$;
create trigger log_pair after insert on yixi_grove.gardeners for each row execute function yixi_grove.log_pair();
create function yixi_grove.log_practice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if (new.progress #> '{grove,quest,collected}') @> '["pond","tower","tara"]'::jsonb
 and (new.progress #>> '{grove,quest,day}')=(now() at time zone 'Asia/Kuala_Lumpur')::date::text then
 insert into yixi_grove.milestones values(new.user_id,'practice',(now() at time zone 'UTC')::date) on conflict do nothing;
 end if;
 return new;
end $$;
create trigger log_practice after insert or update of progress on public.yixi_member_saves for each row execute function yixi_grove.log_practice();
create function public.yixi_grove_totals(p_days int) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform game_admin_private.require_operator('yixiisland');
 return (select jsonb_build_object('practice',count(distinct member) filter(where kind='practice'),'invited',count(distinct member) filter(where kind='invited')) from yixi_grove.milestones where day >= (now() at time zone 'UTC')::date-least(90,greatest(1,p_days))+1);
end $$;
create table yixi_grove.ribbons (
 id uuid primary key, tree_id uuid not null references yixi_grove.trees,
 wish text not null check(length(wish) between 1 and 120), created_at timestamptz not null default now()
);
create index on yixi_grove.ribbons(tree_id,created_at desc);
alter table yixi_grove.ribbons enable row level security;
create function public.yixi_tree_ribbons(p_id uuid default null,p_wish text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare tid uuid;
begin
 select tree_id into tid from yixi_grove.gardeners where user_id=auth.uid();
 if tid is null then raise exception 'Tree membership required'; end if;
 if p_id is not null then
 insert into yixi_grove.ribbons(id,tree_id,wish) values(p_id,tid,trim(p_wish)) on conflict do nothing;
 end if;
 return (select coalesce(jsonb_agg(r.wish order by created_at desc),'[]') from (select wish,created_at from yixi_grove.ribbons where tree_id=tid order by created_at desc limit 30) r);
end $$;
revoke all on function public.yixi_grove_totals(int),public.yixi_tree_ribbons(uuid,text) from public,anon;
grant execute on function public.yixi_grove_totals(int),public.yixi_tree_ribbons(uuid,text) to authenticated;
