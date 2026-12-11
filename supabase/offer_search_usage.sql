create table if not exists public.offer_search_usage (
  usage_day date not null,
  user_id uuid not null,
  searches integer not null check (searches > 0),
  primary key (usage_day, user_id)
);

alter table public.offer_search_usage enable row level security;
revoke all on table public.offer_search_usage from public, anon, authenticated;

-- PostgREST verifies the caller's access token. A transaction-level lock keeps
-- the site-wide allowance atomic across simultaneous serverless instances.
create or replace function public.consume_offer_search()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  traveller uuid := auth.uid();
  today date := (now() at time zone 'UTC')::date;
  site_used integer;
  traveller_used integer;
begin
  if traveller is null then return false; end if;
  perform pg_catalog.pg_advisory_xact_lock(19082026, 2401);
  delete from public.offer_search_usage where usage_day < today;
  select coalesce(sum(searches), 0), coalesce(max(searches) filter (where user_id = traveller), 0)
    into site_used, traveller_used from public.offer_search_usage where usage_day = today;
  if site_used >= 60 or traveller_used >= 5 then return false; end if;
  insert into public.offer_search_usage (usage_day, user_id, searches) values (today, traveller, 1)
    on conflict (usage_day, user_id) do update set searches = public.offer_search_usage.searches + 1;
  return true;
end;
$$;
revoke all on function public.consume_offer_search() from public, anon, authenticated;
grant execute on function public.consume_offer_search() to authenticated;
