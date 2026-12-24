-- "What brings you here?" can have several answers: need a room, have one to fill, or team up to rent.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run.

alter table public.profiles add column if not exists intents text[]
  check (intents <@ array['need', 'have', 'together'] and cardinality(intents) between 1 and 3);

-- Carries over the single answers people have already given. The old column stays, unused.
update public.profiles set intents = array[intent] where intents is null and intent is not null;

grant insert (intents), update (intents) on public.profiles to authenticated;

-- One optional profile photo. The file lives in storage; the profile keeps its name and main colour.
alter table public.profiles add column if not exists photo text
  check (photo ~ ('^' || user_id::text || '/[0-9a-f-]{36}\.jpg$'));
alter table public.profiles add column if not exists photo_hue smallint check (photo_hue between 0 and 359);
grant insert (photo, photo_hue), update (photo, photo_hue) on public.profiles to authenticated;

-- A private folder for each person: JPEG only, 1 MB at most. For now only the owner can open their photo.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 1048576, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Open your own photos" on storage.objects;
create policy "Open your own photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Add your own photos" on storage.objects;
create policy "Add your own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Delete your own photos" on storage.objects;
create policy "Delete your own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
