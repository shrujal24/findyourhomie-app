-- One row per person, holding their onboarding answers. Later onboarding steps add columns here.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run.

create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  intent text check (intent in ('need', 'have', 'together')),
  -- What someone chooses to eat, nothing more. Never use it to guess religion or caste.
  -- null: not answered, or skipped. Empty: answered, and nothing on the list fits.
  food text[] check (food <@ array['veg', 'eggetarian', 'jain', 'halal', 'nonveg', 'vegan'] and cardinality(food) <= 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Basics. All null until answered. Added separately, so this also upgrades a table made by an earlier copy.
alter table public.profiles add column if not exists name text check (name = btrim(name) and char_length(name) between 1 and 40);
-- Private: only the person themselves can read it. Other people must only ever be shown an age.
alter table public.profiles add column if not exists born date check (born >= '1900-01-01' and born <= current_date - interval '18 years');
alter table public.profiles add column if not exists gender text check (gender in ('woman', 'man', 'nonbinary', 'unsaid'));
alter table public.profiles add column if not exists occupation text check (occupation in ('student', 'working', 'both', 'looking'));
alter table public.profiles add column if not exists workplace text check (workplace = btrim(workplace) and char_length(workplace) between 1 and 80);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- Row Level Security: people can only see and change their own row.
alter table public.profiles enable row level security;

drop policy if exists "Read your own profile" on public.profiles;
create policy "Read your own profile" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Create your own profile" on public.profiles;
create policy "Create your own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Change your own profile" on public.profiles;
create policy "Change your own profile" on public.profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- New tables in this project are closed to the app until opened. Visitors who aren't signed in get nothing.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (user_id, intent, food, name, born, gender, occupation, workplace), update (user_id, intent, food, name, born, gender, occupation, workplace) on public.profiles to authenticated;
