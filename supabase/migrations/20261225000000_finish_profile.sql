-- The end of onboarding: deal-breakers, more photos, and a few lines about someone.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. It only adds columns; nobody's answers change.

alter table public.profiles
  add column if not exists deal_breakers text[]
    check (cardinality(deal_breakers) <= 3 and deal_breakers <@ array['smokefree', 'nopets', 'vegkitchen', 'quiet', 'tidy', 'fewguests', 'language', 'samegender']),
  -- Up to five after the main one, which stays in "photo". Each must be in the person's own folder.
  add column if not exists more_photos text[]
    check (cardinality(more_photos) <= 5 and more_photos::text ~ ('^\{(' || user_id::text || '/[0-9a-f-]{36}\.jpg(,(?!\})|(?=\})))*\}$')),
  add column if not exists about_sunday text check (about_sunday = btrim(about_sunday) and char_length(about_sunday) between 1 and 150),
  add column if not exists about_roommate text check (about_roommate = btrim(about_roommate) and char_length(about_roommate) between 1 and 150),
  add column if not exists about_meal text check (about_meal = btrim(about_meal) and char_length(about_meal) between 1 and 150);

grant insert (deal_breakers, more_photos, about_sunday, about_roommate, about_meal),
      update (deal_breakers, more_photos, about_sunday, about_roommate, about_meal)
  on public.profiles to authenticated;
