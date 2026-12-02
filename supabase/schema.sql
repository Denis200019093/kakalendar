-- Run once in Supabase Dashboard -> SQL Editor

create table if not exists public.poops (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  occurred_at timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

create index if not exists poops_user_time_idx on public.poops (user_id, occurred_at);

alter table public.poops enable row level security;

create policy "poops select own" on public.poops
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "poops insert own" on public.poops
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "poops update own" on public.poops
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "poops delete own" on public.poops
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Symptom details (same as migration_002_symptoms.sql)
alter table public.poops
  add column if not exists bristol  smallint check (bristol between 1 and 7),
  add column if not exists color    text,
  add column if not exists symptoms text[] not null default '{}',
  add column if not exists pain     smallint check (pain between 0 and 3),
  add column if not exists note     text check (char_length(note) <= 1000);
