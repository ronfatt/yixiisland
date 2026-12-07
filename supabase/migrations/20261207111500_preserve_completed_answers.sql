create or replace function public.yixi_upsert_consultation(p_entry jsonb) returns void language plpgsql security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); entry_id uuid; conversation uuid;
begin
 if uid is null then raise exception 'Please sign in' using errcode='42501'; end if;
 entry_id:=coalesce(nullif(p_entry->>'id','')::uuid,md5(uid::text||p_entry::text)::uuid);
 conversation:=coalesce(nullif(p_entry->>'conversationId','')::uuid,entry_id);
 insert into public.yixi_consultations(id,user_id,conversation_id,asked_at,question,answer,status,mode,model,hex)
 values(entry_id,uid,conversation,coalesce(nullif(p_entry->>'askedAt','')::timestamptz,nullif(p_entry->>'day','')::date::timestamptz,now()),p_entry->>'question',coalesce(p_entry->>'answer',''),coalesce(p_entry->>'status',case when p_entry->>'mode'='offline' then 'offline' else 'answered' end),p_entry->>'mode',p_entry->>'model',p_entry->>'hex')
 on conflict(id) do update set answer=case when excluded.status in ('pending','failed') and public.yixi_consultations.status in ('answered','offline') then public.yixi_consultations.answer else excluded.answer end,status=case when excluded.status in ('pending','failed') and public.yixi_consultations.status in ('answered','offline') then public.yixi_consultations.status else excluded.status end,mode=excluded.mode,model=excluded.model,hex=excluded.hex,updated_at=now()
 where public.yixi_consultations.user_id=uid;
end;$$;
