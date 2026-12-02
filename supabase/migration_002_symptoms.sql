-- Run once in Supabase Dashboard -> SQL Editor (adds symptom details to each entry)

alter table public.poops
  add column if not exists bristol  smallint check (bristol between 1 and 7),
  add column if not exists color    text,
  add column if not exists symptoms text[] not null default '{}',
  add column if not exists pain     smallint check (pain between 0 and 3),
  add column if not exists note     text check (char_length(note) <= 1000);
