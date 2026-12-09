begin;
do $$
declare test_user uuid; test_session uuid:=gen_random_uuid(); denied boolean; payload jsonb;
begin
 if has_schema_privilege('authenticated','game_admin_private','usage') then raise exception 'Private schema exposed';end if;
 if has_function_privilege('anon','public.game_admin_context()','execute') then raise exception 'Anonymous access exposed';end if;
 if not has_function_privilege('authenticated','public.game_admin_context()','execute') then raise exception 'Admin endpoint unavailable';end if;
 select u.id into test_user from auth.users u where u.email like '%@example.invalid' and not exists(select 1 from game_admin_private.operators o where o.user_id=u.id) limit 1;
 if test_user is null then raise exception 'No existing synthetic test identity available';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',test_user,'role','authenticated','session_id',test_session,'user_metadata',jsonb_build_object('admin',true))::text,true);
 denied:=false;begin perform public.game_admin_context();exception when insufficient_privilege then denied:=true;end;
 if not denied then raise exception 'Ordinary member or metadata spoof bypassed gate';end if;
 insert into auth.sessions(id,user_id,not_after) values(test_session,test_user,now()+interval '1 hour');
 insert into game_admin_private.operators(user_id,role) values(test_user,'owner');
 payload:=public.game_admin_context();if jsonb_array_length(payload->'games')<1 then raise exception 'Authorized admin cannot read games';end if;
 payload:=public.game_admin_overview('yixiisland',30,true);if not payload ? 'members' then raise exception 'Stats unavailable';end if;
 payload:=public.game_admin_members('yixiisland',''' OR true',0,25,true);if (payload->>'total')::integer<>0 then raise exception 'Search filter bypass';end if;
 payload:=public.game_admin_member_detail('yixiisland',test_user);if payload::text like '%encrypted_password%' or payload::text like '%refresh_token%' then raise exception 'Credential leakage';end if;
 perform public.game_admin_consultations('yixiisland',test_user);
 perform set_config('request.jwt.claims',jsonb_build_object('sub',test_user,'role','authenticated','session_id',gen_random_uuid())::text,true);
 denied:=false;begin perform public.game_admin_context();exception when insufficient_privilege then denied:=true;end;if not denied then raise exception 'Invalid session accepted';end if;
 perform set_config('request.jwt.claims',jsonb_build_object('sub',test_user,'role','authenticated','session_id',test_session)::text,true);
 update game_admin_private.operators set active=false where user_id=test_user;
 denied:=false;begin perform public.game_admin_context();exception when insufficient_privilege then denied:=true;end;if not denied then raise exception 'Revoked admin accepted';end if;
end;$$;
rollback;
select 'PASS: anonymous/member/spoof/invalid-session/revoked-admin denied; authorized reads work; no credentials leaked; all temporary grants and audit writes rolled back' as security_checks;
