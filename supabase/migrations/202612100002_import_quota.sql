create table public.import_daily_usage (
  day date not null,
  scope text not null,
  attempts integer not null check (attempts >= 0),
  primary key (day, scope)
);

alter table public.import_daily_usage enable row level security;
revoke all on public.import_daily_usage from public, anon, authenticated, service_role;

create function public.claim_place_import(for_user uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  usage_day date := (now() at time zone 'UTC')::date;
  user_scope text := for_user::text;
  allowed boolean;
begin
  if for_user is null then
    return false;
  end if;

  -- A shared lock per UTC day guards both caps in the same transaction.
  perform pg_catalog.pg_advisory_xact_lock(20756322, usage_day - date '2000-01-01');
  select
    coalesce(max(attempts) filter (where scope = 'global'), 0) < 50
    and coalesce(max(attempts) filter (where scope = user_scope), 0) < 3
  into allowed
  from public.import_daily_usage
  where day = usage_day and scope in ('global', user_scope);

  if not allowed then
    return false;
  end if;

  insert into public.import_daily_usage (day, scope, attempts)
  values (usage_day, 'global', 1), (usage_day, user_scope, 1)
  on conflict (day, scope) do update set attempts = public.import_daily_usage.attempts + 1;
  -- Keep a week of counters without a separate scheduled job.
  delete from public.import_daily_usage where day < usage_day - 7;
  return true;
end;
$$;

revoke all on function public.claim_place_import(uuid) from public, anon, authenticated;
grant execute on function public.claim_place_import(uuid) to service_role;
