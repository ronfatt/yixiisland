create table yixi_grove.blessings (
  member uuid not null references auth.users(id) on delete cascade,
  day date not null,
  reels smallint[] not null check (cardinality(reels)=3 and 0<=all(reels) and 7>=all(reels)),
  drawn_at timestamptz not null default now(),
  primary key(member, day)
);
alter table yixi_grove.blessings enable row level security;
revoke all on yixi_grove.blessings from public, anon, authenticated;

-- Only anonymous festival data crosses account boundaries.
create table public.yixi_festivals (
  id uuid primary key default gen_random_uuid(),
  deity smallint not null check(deity between 0 and 7),
  started_at timestamptz not null default now()
);
alter table public.yixi_festivals enable row level security;
revoke all on public.yixi_festivals from public,anon,authenticated;
grant select on public.yixi_festivals to authenticated;
create policy live_festivals on public.yixi_festivals for select to authenticated
  using (started_at > now() - interval '30 seconds');
alter publication supabase_realtime add table public.yixi_festivals;

create function public.yixi_three_blessings(p_draw boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  today date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
  drawn smallint[];
begin
  if uid is null then raise exception 'Sign in required'; end if;
  if p_draw then
    insert into yixi_grove.blessings(member,day,reels)
      values(uid,today,array[floor(random()*8),floor(random()*8),floor(random()*8)]::smallint[])
      on conflict (member,day) do nothing returning reels into drawn;
    if drawn[1]=drawn[2] and drawn[2]=drawn[3] then
      insert into public.yixi_festivals(deity) values(drawn[1]);
    end if;
  end if;
  return jsonb_build_object('day',today,'fresh',drawn is not null,
    'today',(select jsonb_build_object('reels',reels,'at',drawn_at) from yixi_grove.blessings where member=uid and day=today),
    'album',(select coalesce(jsonb_agg(distinct array(select n from unnest(reels) n order by n)),'[]')
             from yixi_grove.blessings where member=uid));
end $$;
revoke all on function public.yixi_three_blessings(boolean) from public,anon;
grant execute on function public.yixi_three_blessings(boolean) to authenticated;
