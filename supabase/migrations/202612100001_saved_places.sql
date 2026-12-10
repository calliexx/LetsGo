create table public.saved_places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  category text not null check (category in ('Food', 'Cafés', 'Activities', 'Shops', 'Other')),
  address text not null check (char_length(btrim(address)) between 1 and 240),
  latitude double precision,
  longitude double precision,
  provenance text,
  source_url text check (char_length(source_url) <= 1000 and source_url ~* '^https?://[^[:space:]]+$'),
  note text not null default '' check (char_length(note) <= 600),
  created_at timestamptz not null default now(),
  constraint saved_places_valid_coordinates check (
    (latitude is null and longitude is null and provenance is null)
    or (latitude is not null and longitude is not null and provenance is not null
      and latitude between -90 and 90 and longitude between -180 and 180
      and provenance in ('user_provided', 'independent'))
  )
);

create unique index saved_places_by_identity
  on public.saved_places (user_id, lower(btrim(name)), lower(btrim(address)));

create index saved_places_by_owner
  on public.saved_places (user_id, created_at desc);

alter table public.saved_places enable row level security;
revoke all on public.saved_places from public, anon, authenticated;
grant select, insert, update, delete on public.saved_places to authenticated;

create policy "Owners can read saved places"
  on public.saved_places for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Owners can create saved places"
  on public.saved_places for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Owners can update saved places"
  on public.saved_places for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Owners can remove saved places"
  on public.saved_places for delete to authenticated
  using (user_id = (select auth.uid()));
