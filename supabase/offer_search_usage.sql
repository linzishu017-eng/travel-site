begin;

create table if not exists public.offer_search_usage (
  usage_day date not null,
  user_id uuid not null,
  searches integer not null check (searches > 0),
  primary key (usage_day, user_id)
);

create table if not exists public.offer_search_daily_totals (
  usage_day date primary key,
  searches bigint not null check (searches >= 0)
);

alter table public.offer_search_usage enable row level security;
alter table public.offer_search_daily_totals enable row level security;
revoke all on public.offer_search_usage, public.offer_search_daily_totals from public, anon, authenticated;

create or replace function public.consume_offer_search()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  traveller uuid := auth.uid();
  today date := (now() at time zone 'UTC')::date;
  site_used bigint;
begin
  if traveller is null then return false; end if;

  -- Initialize each day once, preserving usage from earlier schema versions.
  insert into public.offer_search_daily_totals (usage_day, searches)
    select today, (select coalesce(sum(searches), 0) from public.offer_search_usage where usage_day = today)
    where not exists (select 1 from public.offer_search_daily_totals where usage_day = today)
    on conflict (usage_day) do nothing;

  -- Every successful claim updates this same row. READ COMMITTED waits and
  -- sees the new count. A stale REPEATABLE READ/SERIALIZABLE writer must retry.
  select searches into strict site_used from public.offer_search_daily_totals
    where usage_day = today for update;
  if site_used >= 60 then return false; end if;

  insert into public.offer_search_usage (usage_day, user_id, searches) values (today, traveller, 1)
    on conflict (usage_day, user_id) do update set searches = offer_search_usage.searches + 1
    where offer_search_usage.searches < 5;
  if not found then return false; end if;

  update public.offer_search_daily_totals set searches = searches + 1 where usage_day = today;
  delete from public.offer_search_usage where usage_day < today;
  delete from public.offer_search_daily_totals where usage_day < today;
  return true;
end;
$$;
revoke all on function public.consume_offer_search() from public, anon, authenticated;
grant execute on function public.consume_offer_search() to authenticated;

commit;
