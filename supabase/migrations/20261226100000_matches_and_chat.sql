-- Swipes, matches, chat, and the safety tools that go with them: unmatch, block and report.
-- Nobody can read or write these tables directly, not even their own rows. Everything goes through the functions
-- below, so nobody can find out who swiped on them, or message someone they haven't matched with.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. Nobody's answers change.
begin;

create table if not exists public.swipes (
  from_user uuid not null references auth.users (id) on delete cascade,
  to_user uuid not null references auth.users (id) on delete cascade,
  likes boolean not null,
  created_at timestamptz not null default now(),
  primary key (from_user, to_user),
  check (from_user <> to_user)
);
create index if not exists swipes_to on public.swipes (to_user);

-- One row for each pair, for ever. "a" is always the smaller id, so a pair can't match twice.
create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references auth.users (id) on delete cascade,
  b uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- Unmatched or blocked. The pair never meets again, and neither can open the chat.
  ended_at timestamptz,
  -- Whether each has seen the match, and the last message each has read.
  a_seen boolean not null default false,
  b_seen boolean not null default false,
  a_read bigint not null default 0,
  b_read bigint not null default 0,
  unique (a, b),
  check (a < b)
);
create index if not exists matches_b on public.matches (b);

create table if not exists public.messages (
  seq bigint generated always as identity primary key,
  -- Made by the phone, so that sending again after a lost connection never posts twice.
  id uuid not null unique,
  match_id uuid not null references public.matches (id) on delete cascade,
  sender uuid not null references auth.users (id) on delete cascade,
  body text check (body = btrim(body) and char_length(body) between 1 and 2000),
  photo text,
  sent_at timestamptz not null default now(),
  check ((body is null) <> (photo is null))
);
create index if not exists messages_match on public.messages (match_id, seq);

create table if not exists public.blocks (
  blocker uuid not null references auth.users (id) on delete cascade,
  blocked uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);
create index if not exists blocks_blocked on public.blocks (blocked);

-- Read these in Supabase: Table Editor, reports. Kept even if either account is deleted.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid references auth.users (id) on delete set null,
  reported uuid references auth.users (id) on delete set null,
  match_id uuid references public.matches (id) on delete set null,
  reason text not null check (reason in ('fake', 'scam', 'harassment', 'discrimination', 'other')),
  details text check (details = btrim(details) and char_length(details) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.swipes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
revoke all on public.swipes, public.matches, public.messages, public.blocks, public.reports from public, anon, authenticated;

-- Whether `them` may be shown to `me`. The same as before, and now a block hides both people from each other.
create or replace function public.shows_homie(them public.profiles, me public.profiles) returns boolean
language sql stable set search_path = '' as $$
  select auth.uid() is not null
    and them.user_id <> auth.uid()
    and them.looking_status <> 'found'
    and them.intents && array['need', 'together']
    and them.name is not null
    and them.areas is not null
    and them.born <= current_date - interval '18 years'
    -- "Same-gender home" counts both ways. Someone who hasn't said, or would rather not, is never hidden by it.
    and (('samegender' = any (them.deal_breakers) or 'samegender' = any (me.deal_breakers))
      and them.gender <> me.gender and them.gender <> 'unsaid' and me.gender <> 'unsaid') is not true
    and not exists (select 1 from public.blocks x where (x.blocker, x.blocked) in ((auth.uid(), them.user_id), (them.user_id, auth.uid())))
$$;

-- The other person in one of my matches, or nothing if it has ended or isn't mine.
create or replace function public.chat_mate(match uuid) returns uuid
language sql stable set search_path = '' as $$
  select case when m.a = auth.uid() then m.b else m.a end from public.matches m
  where m.id = match and m.ended_at is null and auth.uid() in (m.a, m.b)
$$;

-- The deck: people I haven't swiped on yet. Now with when they want to move in.
drop function if exists public.homies();
create function public.homies()
returns table (id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text, gender text, move_when text, move_date date)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.name, extract(year from age(current_date, p.born))::integer, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    p.food, p.languages, p.bedtime, p.tidiness, p.guests, p.smoking, p.pets, p.work_from, nullif(p.gender, 'unsaid'), p.move_when, p.move_date
  from public.profiles p left join public.profiles me on me.user_id = auth.uid()
  where public.shows_homie(p, me)
    and not exists (select 1 from public.swipes s where s.from_user = auth.uid() and s.to_user = p.user_id)
    and not exists (select 1 from public.matches m where m.a = least(auth.uid(), p.user_id) and m.b = greatest(auth.uid(), p.user_id))
  order by p.created_at desc
  limit 200
$$;

-- Saves a swipe. Says so when it makes a match; otherwise it never tells whether the other person has swiped.
create or replace function public.swipe(target uuid, likes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  pair public.matches;
begin
  if me is null or target is null or likes is null or target = me then return jsonb_build_object('result', 'gone'); end if;
  -- Two people swiping on each other at the same moment take turns, so one of them always sees the other's swipe.
  perform pg_advisory_xact_lock(hashtextextended(least(me, target)::text || greatest(me, target)::text, 0));
  select * into pair from public.matches m where m.a = least(me, target) and m.b = greatest(me, target);
  if found then
    return case when pair.ended_at is null then jsonb_build_object('result', 'match', 'match', pair.id) else jsonb_build_object('result', 'gone') end;
  end if;
  if not exists (select 1 from public.profiles p left join public.profiles mine on mine.user_id = me where p.user_id = target and public.shows_homie(p, mine)) then
    return jsonb_build_object('result', 'gone');
  end if;
  insert into public.swipes as s (from_user, to_user, likes) values (me, target, swipe.likes)
    on conflict (from_user, to_user) do update set likes = excluded.likes, created_at = now();
  if swipe.likes and exists (select 1 from public.swipes s where s.from_user = target and s.to_user = me and s.likes) then
    insert into public.matches as m (a, b, a_seen, b_seen) values (least(me, target), greatest(me, target), me < target, target < me) returning * into pair;
    return jsonb_build_object('result', 'match', 'match', pair.id);
  end if;
  return jsonb_build_object('result', 'saved');
end $$;

-- Takes a swipe back. Too late once it has become a match.
create or replace function public.undo_swipe(target uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(least(auth.uid(), target)::text || greatest(auth.uid(), target)::text, 0));
  if exists (select 1 from public.matches m where m.a = least(auth.uid(), target) and m.b = greatest(auth.uid(), target)) then return false; end if;
  delete from public.swipes s where s.from_user = auth.uid() and s.to_user = target;
  return true;
end $$;

-- "Start again": brings back everyone I passed on.
create or replace function public.forget_passes() returns void
language sql security definer set search_path = '' as $$
  delete from public.swipes s where s.from_user = auth.uid() and not s.likes
$$;

-- My matches with what the deck shows about each person, and where the chat has got to.
create or replace function public.my_matches()
returns table (match_id uuid, matched_at timestamptz, seen boolean, last_body text, last_photo boolean, last_mine boolean, last_at timestamptz, unread integer,
  id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text, gender text, move_when text, move_date date)
language sql stable security definer set search_path = '' as $$
  select m.id, m.created_at, case when m.a = auth.uid() then m.a_seen else m.b_seen end,
    l.body, l.photo is not null, l.sender = auth.uid(), l.sent_at,
    (select count(*)::integer from public.messages n where n.match_id = m.id and n.sender <> auth.uid() and n.seq > case when m.a = auth.uid() then m.a_read else m.b_read end),
    p.user_id, p.name, extract(year from age(current_date, p.born))::integer, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    p.food, p.languages, p.bedtime, p.tidiness, p.guests, p.smoking, p.pets, p.work_from, nullif(p.gender, 'unsaid'), p.move_when, p.move_date
  from public.matches m
  join public.profiles p on p.user_id = case when m.a = auth.uid() then m.b else m.a end
  left join lateral (select * from public.messages x where x.match_id = m.id order by x.seq desc limit 1) l on true
  where auth.uid() in (m.a, m.b) and m.ended_at is null
  order by coalesce(l.sent_at, m.created_at) desc
  limit 200
$$;

create or replace function public.see_match(match uuid) returns void
language sql security definer set search_path = '' as $$
  update public.matches m set a_seen = m.a_seen or m.a = auth.uid(), b_seen = m.b_seen or m.b = auth.uid()
  where m.id = match and auth.uid() in (m.a, m.b)
$$;

-- For the badges. `mark` changes whenever there is anything new to show.
create or replace function public.chat_pulse() returns jsonb
language sql stable security definer set search_path = '' as $$
  with mine as (select m.*, case when m.a = auth.uid() then m.a_seen else m.b_seen end as seen, case when m.a = auth.uid() then m.a_read else m.b_read end as read_to
    from public.matches m where auth.uid() in (m.a, m.b) and m.ended_at is null)
  select jsonb_build_object(
    'fresh', (select count(*) from mine where not seen),
    'unread', (select count(*) from mine join public.messages n on n.match_id = mine.id where n.sender <> auth.uid() and n.seq > mine.read_to),
    'mark', (select count(*) || '-' || coalesce(max((select max(n.seq) from public.messages n where n.match_id = mine.id)), 0) from mine))
$$;

-- Fifty messages at a time: the newest, the ones after a message, or the ones before one.
create or replace function public.chat_messages(match uuid, after bigint default null, before bigint default null)
returns table (seq bigint, id uuid, mine boolean, body text, photo text, sent_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.chat_mate(match) is null then raise exception 'chat ended' using errcode = 'P0002'; end if;
  if after is not null then
    return query select n.seq, n.id, n.sender = auth.uid(), n.body, n.photo, n.sent_at from public.messages n where n.match_id = match and n.seq > after order by n.seq limit 50;
  else
    return query select * from (select n.seq, n.id, n.sender = auth.uid(), n.body, n.photo, n.sent_at from public.messages n
      where n.match_id = match and (before is null or n.seq < before) order by n.seq desc limit 50) page order by 1;
  end if;
end $$;

create or replace function public.send_message(match uuid, message uuid, words text default null, picture text default null)
returns table (seq bigint, sent_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  -- Sends in one chat take turns. So an unmatch can't slip in halfway, and messages always arrive in order:
  -- otherwise a phone that had already seen number 11 would never ask for a late number 10.
  perform 1 from public.matches m where m.id = match for update;
  if public.chat_mate(match) is null then raise exception 'chat ended' using errcode = 'P0002'; end if;
  if picture is not null and picture !~ ('^' || match::text || '/' || auth.uid()::text || '/[0-9a-f-]{36}\.jpg$') then raise exception 'not your photo' using errcode = '23514'; end if;
  if (select count(*) from public.messages n where n.sender = auth.uid() and n.sent_at > now() - interval '1 minute') >= 40 then
    raise exception 'too many messages' using errcode = '54000';
  end if;
  insert into public.messages (id, match_id, sender, body, photo) values (message, match, auth.uid(), nullif(btrim(words), ''), picture) on conflict (id) do nothing;
  return query select n.seq, n.sent_at from public.messages n where n.id = message and n.sender = auth.uid() and n.match_id = match;
end $$;

create or replace function public.read_chat(match uuid, up_to bigint) returns void
language sql security definer set search_path = '' as $$
  update public.matches m set
    a_seen = m.a_seen or m.a = auth.uid(), b_seen = m.b_seen or m.b = auth.uid(),
    a_read = case when m.a = auth.uid() then greatest(m.a_read, up_to) else m.a_read end,
    b_read = case when m.b = auth.uid() then greatest(m.b_read, up_to) else m.b_read end
  where m.id = match and auth.uid() in (m.a, m.b) and m.ended_at is null
$$;

create or replace function public.unmatch(match uuid) returns void
language sql security definer set search_path = '' as $$
  update public.matches m set ended_at = now() where m.id = match and auth.uid() in (m.a, m.b) and m.ended_at is null
$$;

-- Hides both people from each other everywhere, and ends their match. The other person is never told.
create or replace function public.block_homie(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or target is null or target = auth.uid() then return; end if;
  insert into public.blocks (blocker, blocked) values (auth.uid(), target) on conflict do nothing;
  update public.matches m set ended_at = now() where m.a = least(auth.uid(), target) and m.b = greatest(auth.uid(), target) and m.ended_at is null;
end $$;

create or replace function public.report_homie(target uuid, why text, words text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null or target is null or target = auth.uid() then raise exception 'nobody to report' using errcode = '23514'; end if;
  if (select count(*) from public.reports r where r.reporter = auth.uid() and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'too many reports' using errcode = '54000';
  end if;
  insert into public.reports (reporter, reported, match_id, reason, details)
  values (auth.uid(), target, (select m.id from public.matches m where m.a = least(auth.uid(), target) and m.b = greatest(auth.uid(), target)), why, nullif(btrim(words), ''));
end $$;

-- Someone's main photo opens for people who see them in the deck, and for their matches.
create or replace function public.is_homie_photo(file text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p left join public.profiles me on me.user_id = auth.uid()
    where p.user_id::text = split_part(file, '/', 1) and p.photo = file
      and (public.shows_homie(p, me) or exists (select 1 from public.matches m where m.a = least(auth.uid(), p.user_id) and m.b = greatest(auth.uid(), p.user_id) and m.ended_at is null))
  )
$$;

-- Chat photos: match / sender / file. Only the two people in an open chat can see them, and each adds only their own.
create or replace function public.is_chat_file(file text, adding boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.matches m where m.id::text = split_part(file, '/', 1) and m.ended_at is null and auth.uid() in (m.a, m.b))
    and (not adding or split_part(file, '/', 2) = auth.uid()::text)
$$;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-photos', 'chat-photos', false, 1048576, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Open photos in your chats" on storage.objects;
create policy "Open photos in your chats" on storage.objects for select to authenticated using (bucket_id = 'chat-photos' and public.is_chat_file(name, false));
drop policy if exists "Add photos to your chats" on storage.objects;
create policy "Add photos to your chats" on storage.objects for insert to authenticated with check (bucket_id = 'chat-photos' and public.is_chat_file(name, true));

-- New functions are open to everyone until closed. The first two stay closed: only the others use them.
revoke all on function public.shows_homie(public.profiles, public.profiles), public.chat_mate(uuid), public.homies(), public.swipe(uuid, boolean), public.undo_swipe(uuid), public.forget_passes(),
  public.my_matches(), public.see_match(uuid), public.chat_pulse(), public.chat_messages(uuid, bigint, bigint), public.send_message(uuid, uuid, text, text), public.read_chat(uuid, bigint),
  public.unmatch(uuid), public.block_homie(uuid), public.report_homie(uuid, text, text), public.is_homie_photo(text), public.is_chat_file(text, boolean) from public, anon, authenticated;
grant execute on function public.homies(), public.swipe(uuid, boolean), public.undo_swipe(uuid), public.forget_passes(),
  public.my_matches(), public.see_match(uuid), public.chat_pulse(), public.chat_messages(uuid, bigint, bigint), public.send_message(uuid, uuid, text, text), public.read_chat(uuid, bigint),
  public.unmatch(uuid), public.block_homie(uuid), public.report_homie(uuid, text, text), public.is_homie_photo(text), public.is_chat_file(text, boolean) to authenticated;
commit;

notify pgrst, 'reload schema';
