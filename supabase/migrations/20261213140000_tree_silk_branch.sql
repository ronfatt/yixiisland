alter table yixi_grove.ribbons add column branch smallint check(branch between 0 and 3);
create function public.yixi_silk(p_id uuid default null,p_wish text default null,p_branch int default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare tid uuid;
begin
 select tree_id into tid from yixi_grove.gardeners where user_id=auth.uid();
 if tid is null then raise exception 'Tree membership required'; end if;
 if p_id is not null then
   if p_branch is null or p_branch not between 0 and 3 then raise exception 'Choose a branch';end if;
   insert into yixi_grove.ribbons(id,tree_id,wish,branch) values(p_id,tid,trim(p_wish),p_branch) on conflict do nothing;
 end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('wish',wish,'branch',coalesce(branch,get_byte(uuid_send(id),0)%4)) order by created_at desc,id),'[]') from
 (select wish,branch,id,created_at from yixi_grove.ribbons where tree_id=tid order by created_at desc,id limit 30) r);
end $$;
revoke all on function public.yixi_silk(uuid,text,int) from public,anon;
grant execute on function public.yixi_silk(uuid,text,int) to authenticated;
