-- Real people in the Homies deck. The profiles table stays closed: everyone still reads only their own row.
-- Other people come through one function, which hands out these details and nothing else:
--   first name, age, main photo, areas, budget, food, languages and the six lifestyle answers.
-- Never add date of birth, gender, commute, workplace, room details or extra photos to it.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. Nobody's answers change.

-- "Found my homie" takes someone out of the deck.
alter table public.profiles add column if not exists looking_status text not null default 'looking'
  check (looking_status in ('looking', 'open', 'found'));
grant insert (looking_status), update (looking_status) on public.profiles to authenticated;

-- Whether `them` may be shown to `me`. Only the two functions below can call it.
create or replace function public.shows_homie(them public.profiles, me public.profiles) returns boolean
language sql stable set search_path = '' as $$
  select auth.uid() is not null
    and them.user_id <> auth.uid()
    and them.looking_status <> 'found'
    -- Looking for a home, and far enough into their profile to be worth showing.
    and them.intents && array['need', 'together']
    and them.name is not null
    and them.areas is not null
    and them.born <= current_date - interval '18 years'
    -- "Same-gender home" is applied here so that gender never leaves the database. It counts both ways.
    -- Someone who hasn't said, or would rather not, is never hidden by it.
    and (('samegender' = any (them.deal_breakers) or 'samegender' = any (me.deal_breakers))
      and them.gender <> me.gender and them.gender <> 'unsaid' and me.gender <> 'unsaid') is not true
$$;

create or replace function public.homies()
returns table (id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.name, extract(year from age(current_date, p.born))::integer, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    p.food, p.languages, p.bedtime, p.tidiness, p.guests, p.smoking, p.pets, p.work_from
  from public.profiles p left join public.profiles me on me.user_id = auth.uid()
  where public.shows_homie(p, me)
  order by p.created_at desc
  limit 200
$$;

-- Whether a file is the main photo of someone you can see in the deck.
create or replace function public.is_homie_photo(file text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p left join public.profiles me on me.user_id = auth.uid()
    where p.user_id::text = split_part(file, '/', 1) and p.photo = file and public.shows_homie(p, me)
  )
$$;

-- New functions are open to everyone until closed. Signed-in people get the two they need.
revoke all on function public.shows_homie(public.profiles, public.profiles) from public, anon, authenticated;
revoke all on function public.homies() from public, anon, authenticated;
revoke all on function public.is_homie_photo(text) from public, anon, authenticated;
grant execute on function public.homies() to authenticated;
grant execute on function public.is_homie_photo(text) to authenticated;

-- Photos stay private. This adds one thing: opening the main photo of someone in your deck.
drop policy if exists "Open homies' main photos" on storage.objects;
create policy "Open homies' main photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.is_homie_photo(name));

notify pgrst, 'reload schema';
