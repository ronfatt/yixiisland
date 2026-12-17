begin;
do $$
declare
  uid uuid:=gen_random_uuid(); sid uuid:=gen_random_uuid();
  today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date;
  baseline jsonb; result jsonb; other uuid;
begin
  insert into auth.users(id) values(uid);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'session_id',sid)::text,true);
  begin perform public.game_admin_blessings(7);raise exception 'unauthorized';exception when insufficient_privilege then null;end;
  begin perform public.yixi_share_blessing(today);raise exception 'missing draw';exception when insufficient_privilege then null;end;
  insert into game_admin_private.operators(user_id,role) values(uid,'owner');
  begin perform public.game_admin_blessings(7);raise exception 'no session';exception when insufficient_privilege then null;end;
  insert into auth.sessions(id,user_id,not_after) values(sid,uid,now()+interval '1 hour');
  baseline:=public.game_admin_blessings(7)->0;
  insert into yixi_grove.blessings(member,day,reels) values(uid,today,'{1,2,1}');
  perform public.yixi_share_blessing(today);
  perform public.yixi_share_blessing(today);
  for i in 1..3 loop
    other:=gen_random_uuid();
    insert into auth.users(id) values(other);
    if i=3 then update game_admin_private.memberships set is_test=true where user_id=other;end if;
    insert into yixi_grove.blessings(member,day,reels) values(other,today,case when i=1 then '{2,3,4}'::smallint[] else '{7,7,7}'::smallint[] end);
  end loop;
  result:=public.game_admin_blessings(7);
  if jsonb_array_length(result)<>7 or (result->6->>'day')::date<>today-6 or
    (result->0->>'drawn')::int<>(baseline->>'drawn')::int+3 or
    (result->0->>'doubles')::int<>(baseline->>'doubles')::int+1 or
    (result->0->>'triples')::int<>(baseline->>'triples')::int+1 or
    (result->0->>'shared')::int is distinct from (baseline->>'shared')::int+1
  then raise exception 'bad counts';end if;
end $$;
select 'passed' as metrics_test;
rollback;
