-- "Where and when", for people looking and for people with a room, plus the lifestyle quiz that comes next.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. It only adds columns; nobody's answers change.

alter table public.profiles
  -- Looking for a place
  add column if not exists areas text[] check (cardinality(areas) between 1 and 10 and areas::text ~ '^\{[a-z-]{2,30}(,[a-z-]{2,30})*\}$'),
  add column if not exists commute text check (commute = btrim(commute) and char_length(commute) between 1 and 80),
  add column if not exists move_when text check (move_when in ('soon', 'date', 'flexible')),
  add column if not exists move_date date,
  add column if not exists stay text check (stay in ('short', 'medium', 'long', 'unsure')),
  add column if not exists budget_min integer check (budget_min between 300 and 3000),
  add column if not exists budget_max integer check (budget_max between 300 and 3000),
  -- Has a room. These start their listing off later. Never an exact address.
  add column if not exists room_city text check (room_city ~ '^[a-z-]{2,30}$'),
  add column if not exists room_area text check (room_area = btrim(room_area) and char_length(room_area) between 1 and 60),
  add column if not exists room_when text check (room_when in ('soon', 'date', 'flexible')),
  add column if not exists room_date date,
  add column if not exists room_stay text check (room_stay in ('short', 'medium', 'long', 'unsure')),
  add column if not exists rent integer check (rent between 100 and 10000),
  -- Lifestyle quiz. The answers match src/lib/habits.ts.
  add column if not exists languages text[] check (cardinality(languages) <= 20 and (cardinality(languages) = 0 or languages::text ~ '^\{[a-z-]{2,30}(,[a-z-]{2,30})*\}$')),
  add column if not exists bedtime text check (bedtime in ('early', 'midnight', 'late', 'varies')),
  add column if not exists tidiness text check (tidiness in ('super', 'enough', 'relaxed')),
  add column if not exists guests text check (guests in ('rarely', 'sometimes', 'often', 'hosting')),
  add column if not exists smoking text check (smoking in ('neither', 'smoke', 'drink', 'both')),
  add column if not exists pets text check (pets in ('have', 'happy', 'none')),
  add column if not exists work_from text check (work_from in ('out', 'mix', 'home'));

-- A date goes with "Pick a date" and with nothing else, and a budget runs from low to high.
alter table public.profiles drop constraint if exists profiles_move_fits, drop constraint if exists profiles_room_fits, drop constraint if exists profiles_budget_fits;
alter table public.profiles
  add constraint profiles_move_fits check ((move_when is not distinct from 'date') = (move_date is not null)),
  add constraint profiles_room_fits check ((room_when is not distinct from 'date') = (room_date is not null)),
  add constraint profiles_budget_fits check ((budget_min is null) = (budget_max is null) and budget_min <= budget_max);

grant insert (areas, commute, move_when, move_date, stay, budget_min, budget_max, room_city, room_area, room_when, room_date, room_stay, rent, languages, bedtime, tidiness, guests, smoking, pets, work_from),
      update (areas, commute, move_when, move_date, stay, budget_min, budget_max, room_city, room_area, room_when, room_date, room_stay, rent, languages, bedtime, tidiness, guests, smoking, pets, work_from)
  on public.profiles to authenticated;
