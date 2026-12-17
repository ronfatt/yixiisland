-- Keep only one successful share per member per Malaysia calendar day.
create table yixi_grove.blessing_shares (
  day date not null,
  member uuid not null references auth.users(id) on delete cascade,
  primary key(day,member)
);
alter table yixi_grove.blessing_shares enable row level security;
revoke all on yixi_grove.blessing_shares from public,anon,authenticated;
create index blessings_by_day on yixi_grove.blessings(day);

create function public.yixi_share_blessing(p_card_day date) returns void
language plpgsql security definer set search_path='' as $$
declare
  uid uuid:=auth.uid();
  today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  if uid is null or not exists (
    select 1 from yixi_grove.blessings where member=uid and day=p_card_day and day<=today
  ) then raise insufficient_privilege; end if;
  insert into yixi_grove.blessing_shares(day,member) values(today,uid)
    on conflict do nothing;
end $$;

create function public.game_admin_blessings(p_days integer default 30) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
  today date:=(now() at time zone 'Asia/Kuala_Lumpur')::date;
  first_day date:=today-least(greatest(p_days,1),90)+1;
begin
  perform game_admin_private.require_operator('yixiisland');
  return (
    with draws as (
      select b.day, case
        when reels[1]=reels[2] and reels[2]=reels[3] then 3
        when reels[1]=reels[2] or reels[1]=reels[3] or reels[2]=reels[3] then 2
        else 1 end as kind
      from yixi_grove.blessings b join game_admin_private.memberships m
        on m.user_id=b.member and m.game_id='yixiisland' and not m.is_test
      where b.day between first_day and today
    ), totals as (
      select day,count(*) as drawn,count(*) filter(where kind=2) as doubles,
        count(*) filter(where kind=3) as triples from draws group by day
    ), shares as (
      select s.day,count(*) as shared from yixi_grove.blessing_shares s
      join game_admin_private.memberships m on m.user_id=s.member and m.game_id='yixiisland' and not m.is_test
      where s.day between first_day and today group by s.day
    )
    select jsonb_agg(jsonb_build_object('day',d.day,'drawn',coalesce(t.drawn,0),
      'doubles',coalesce(t.doubles,0),'triples',coalesce(t.triples,0),
      'shared',case when d.day>=date '2026-12-17' then coalesce(s.shared,0) end) order by d.day desc)
    from (select today-i as day from generate_series(0,today-first_day) i) d
    left join totals t using(day) left join shares s using(day)
  );
end $$;
revoke all on function public.yixi_share_blessing(date),public.game_admin_blessings(integer) from public,anon;
grant execute on function public.yixi_share_blessing(date),public.game_admin_blessings(integer) to authenticated;
