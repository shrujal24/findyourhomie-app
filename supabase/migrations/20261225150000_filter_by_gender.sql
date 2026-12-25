-- Lets people filter Homies by gender, so the deck function now hands it out.
-- "Prefer not to say" is never passed on: it looks the same as not having answered.
-- Still private: date of birth, commute, workplace, room details and extra photos.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. Nobody's answers change.

-- A function can't gain a column, so it is replaced. All of this runs as one step.
begin;
drop function if exists public.homies();
create function public.homies()
returns table (id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text, gender text)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.name, extract(year from age(current_date, p.born))::integer, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    p.food, p.languages, p.bedtime, p.tidiness, p.guests, p.smoking, p.pets, p.work_from, nullif(p.gender, 'unsaid')
  from public.profiles p left join public.profiles me on me.user_id = auth.uid()
  where public.shows_homie(p, me)
  order by p.created_at desc
  limit 200
$$;

revoke all on function public.homies() from public, anon, authenticated;
grant execute on function public.homies() to authenticated;
commit;

notify pgrst, 'reload schema';
