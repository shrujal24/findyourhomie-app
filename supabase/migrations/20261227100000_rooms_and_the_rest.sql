-- Rooms, room requests, saved rooms, notifications, stories, blocked people, help, and a small admin area.
-- As with chats, these tables stay closed: everything goes through the functions below, which decide who may see what.
-- The one exception is your own listing, which you can read and change directly.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. Nobody's answers, matches or messages change.
begin;

-- ---------- Tables ----------

-- Who may open the admin area. Add someone with:
--   insert into public.admins select id from auth.users where email = 'their@email';
create table if not exists public.admins (user_id uuid primary key references auth.users (id) on delete cascade);

-- Closed accounts. They disappear from the app for everyone, and can't swipe, ask, post or write.
create table if not exists public.suspensions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  why text not null check (char_length(why) between 1 and 300),
  created_at timestamptz not null default now()
);

-- One row for each room or home. There is no place for an exact address, on purpose: people share it in a chat.
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'paused', 'filled')),
  -- Hidden by us, such as after a report. The owner can't undo it.
  taken_down boolean not null default false,
  kind text not null check (kind in ('private', 'shared', 'basement', 'sublet', 'apartment', 'house')),
  title text not null check (title = btrim(title) and char_length(title) between 5 and 60),
  city text not null check (city ~ '^[a-z-]{2,30}$'),
  area text check (area = btrim(area) and char_length(area) between 1 and 60),
  transit text check (transit = btrim(transit) and char_length(transit) between 1 and 60),
  price integer not null check (price between 100 and 10000),
  deposit integer check (deposit between 0 and 20000),
  utilities boolean not null default false,
  free_when text not null check (free_when in ('soon', 'date', 'flexible')),
  free_date date,
  stay text not null check (stay in ('short', 'medium', 'long', 'unsure')),
  features text[] not null default '{}' check (cardinality(features) <= 20 and features <@ array['furnished', 'bath', 'laundry', 'parking', 'wifi', 'kitchen', 'entrance', 'desk', 'closet', 'ac', 'dishwasher', 'balcony', 'gym']),
  -- The cover first. Each must be in the owner's own folder.
  photos text[] not null check (cardinality(photos) between 1 and 12 and photos::text ~ ('^\{(' || owner::text || '/[0-9a-f-]{36}\.jpg(,(?!\})|(?=\})))*\}$')),
  -- The people already living there. Never filled in for a whole apartment or house, where it could only be used to turn people away.
  people integer check (people between 1 and 12),
  genders text[] check (genders <@ array['woman', 'man', 'nonbinary']),
  food text[] check (food <@ array['veg', 'eggetarian', 'jain', 'halal', 'nonveg', 'vegan']),
  languages text[] check (cardinality(languages) <= 20 and (cardinality(languages) = 0 or languages::text ~ '^\{[a-z-]{2,30}(,[a-z-]{2,30})*\}$')),
  bedtime text check (bedtime in ('early', 'midnight', 'late', 'varies')),
  tidiness text check (tidiness in ('super', 'enough', 'relaxed')),
  guests text check (guests in ('rarely', 'sometimes', 'often', 'hosting')),
  smoking text check (smoking in ('neither', 'smoke', 'drink', 'both')),
  pets text check (pets in ('have', 'happy', 'none')),
  work_from text check (work_from in ('out', 'mix', 'home')),
  rules text[] not null default '{}' check (rules <@ array['nosmoking', 'nopets', 'vegkitchen', 'quiet', 'noparties', 'noshoes']),
  about text check (about = btrim(about) and char_length(about) between 1 and 600),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rooms_date_fits check ((free_when = 'date') = (free_date is not null)),
  constraint rooms_whole_fits check (kind not in ('apartment', 'house') or (people is null and genders is null and food is null and languages is null and bedtime is null and tidiness is null and guests is null and smoking is null and pets is null and work_from is null))
);
create index if not exists rooms_owner on public.rooms (owner);
create index if not exists rooms_newest on public.rooms (created_at desc) where status = 'active';

create table if not exists public.room_requests (
  id uuid primary key default gen_random_uuid(),
  room uuid not null references public.rooms (id) on delete cascade,
  seeker uuid not null references auth.users (id) on delete cascade,
  note text check (note = btrim(note) and char_length(note) between 1 and 200),
  -- A pending one older than 48 hours counts as closed, even before it says so here.
  status text not null default 'pending' check (status in ('pending', 'accepted', 'closed', 'withdrawn')),
  created_at timestamptz not null default now(),
  answered_at timestamptz
);
create unique index if not exists room_requests_one on public.room_requests (room, seeker) where status = 'pending';
create index if not exists room_requests_seeker on public.room_requests (seeker, created_at desc);
create index if not exists room_requests_room on public.room_requests (room, created_at desc);

create table if not exists public.room_passes (
  user_id uuid not null references auth.users (id) on delete cascade,
  room uuid not null references public.rooms (id) on delete cascade,
  primary key (user_id, room)
);
create table if not exists public.saved_rooms (
  user_id uuid not null references auth.users (id) on delete cascade,
  room uuid not null references public.rooms (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, room)
);
create table if not exists public.room_views (
  room uuid not null references public.rooms (id) on delete cascade,
  viewer uuid not null references auth.users (id) on delete cascade,
  primary key (room, viewer)
);

-- The room a chat is about, when it began with an accepted request.
alter table public.matches add column if not exists room uuid references public.rooms (id) on delete set null;

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references auth.users (id) on delete cascade,
  -- The homie it is about. They say yes before anyone else sees it.
  mate uuid references auth.users (id) on delete set null,
  status text not null check (status in ('waiting', 'shown', 'declined')),
  taken_down boolean not null default false,
  title text not null check (title = btrim(title) and char_length(title) between 3 and 60),
  body text not null check (body = btrim(body) and char_length(body) between 10 and 600),
  city text not null check (city ~ '^[a-z-]{2,30}$'),
  tags text[] not null default '{}' check (cardinality(tags) <= 3 and tags <@ array['chai', 'veg', 'festival', 'cooking', 'quiet', 'firsthome', 'study', 'wfh', 'pets', 'newcomer']),
  photo text check (photo ~ ('^' || author::text || '/[0-9a-f-]{36}\.jpg$')),
  created_at timestamptz not null default now()
);
create index if not exists stories_newest on public.stories (created_at desc);
create index if not exists stories_author on public.stories (author);
create table if not exists public.story_likes (
  story uuid not null references public.stories (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (story, user_id)
);

-- What the bell shows.
create table if not exists public.notices (
  id bigint generated always as identity primary key,
  to_user uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('match', 'request', 'accepted', 'closed', 'story_ask', 'story_yes', 'story_no')),
  who uuid references auth.users (id) on delete cascade,
  room uuid references public.rooms (id) on delete cascade,
  story uuid references public.stories (id) on delete cascade,
  match_id uuid references public.matches (id) on delete cascade,
  seen boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notices_mine on public.notices (to_user, id desc);

create table if not exists public.help_messages (
  id uuid primary key default gen_random_uuid(),
  from_user uuid references auth.users (id) on delete set null,
  words text not null check (words = btrim(words) and char_length(words) between 1 and 1000),
  created_at timestamptz not null default now(),
  handled_at timestamptz
);

alter table public.reports
  add column if not exists room uuid references public.rooms (id) on delete set null,
  add column if not exists story uuid references public.stories (id) on delete set null,
  add column if not exists handled_at timestamptz;

-- What we did in the admin area, and who did it.
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  admin uuid references auth.users (id) on delete set null,
  what text not null,
  target uuid,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.suspensions enable row level security;
alter table public.rooms enable row level security;
alter table public.room_requests enable row level security;
alter table public.room_passes enable row level security;
alter table public.saved_rooms enable row level security;
alter table public.room_views enable row level security;
alter table public.stories enable row level security;
alter table public.story_likes enable row level security;
alter table public.notices enable row level security;
alter table public.help_messages enable row level security;
alter table public.admin_log enable row level security;
revoke all on public.admins, public.suspensions, public.rooms, public.room_requests, public.room_passes, public.saved_rooms, public.room_views, public.stories, public.story_likes, public.notices, public.help_messages, public.admin_log from public, anon, authenticated;

-- ---------- Helpers, closed to the app ----------

create or replace function public.is_suspended(person uuid) returns boolean
language sql stable set search_path = '' as $$ select exists (select 1 from public.suspensions s where s.user_id = person) $$;

create or replace function public.is_blocked(person uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.blocks x where (x.blocker, x.blocked) in ((auth.uid(), person), (person, auth.uid())))
$$;

-- Whether a room is open to other people.
create or replace function public.room_open(r public.rooms) returns boolean
language sql stable set search_path = '' as $$ select r.status = 'active' and not r.taken_down and not public.is_suspended(r.owner) $$;

create or replace function public.story_open(s public.stories) returns boolean
language sql stable set search_path = '' as $$ select s.status = 'shown' and not s.taken_down and not public.is_suspended(s.author) $$;

create or replace function public.need_admin() returns void
language plpgsql stable set search_path = '' as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then raise exception 'admins only' using errcode = '42501'; end if;
end $$;

-- The same as before, and now closed accounts are left out.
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
    and not public.is_blocked(them.user_id)
    and not public.is_suspended(them.user_id)
    and not public.is_suspended(auth.uid())
$$;

create or replace function public.chat_mate(match uuid) returns uuid
language sql stable set search_path = '' as $$
  select case when m.a = auth.uid() then m.b else m.a end from public.matches m
  where m.id = match and m.ended_at is null and auth.uid() in (m.a, m.b) and not public.is_suspended(auth.uid())
$$;

-- What other people see of a room. Only the owner's first name, age and main photo go with it.
create or replace view public.room_cards as
  select r.id, r.owner, r.status, r.kind, r.title, r.city, r.area, r.transit, r.price, r.deposit, r.utilities, r.free_when, r.free_date, r.stay, r.features, r.photos,
    r.people, r.genders, r.food, r.languages, r.bedtime, r.tidiness, r.guests, r.smoking, r.pets, r.work_from, r.rules, r.about, r.created_at,
    p.name as owner_name, extract(year from age(current_date, p.born))::integer as owner_age, p.photo as owner_photo, p.photo_hue as owner_hue
  from public.rooms r left join public.profiles p on p.user_id = r.owner;
revoke all on public.room_cards from public, anon, authenticated;

-- ---------- Swiping, as before, and now with a notification for a match ----------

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
    insert into public.notices (to_user, kind, who, match_id) values (target, 'match', me, pair.id);
    return jsonb_build_object('result', 'match', 'match', pair.id);
  end if;
  return jsonb_build_object('result', 'saved');
end $$;

-- As before, plus the room a chat is about.
drop function if exists public.my_matches();
create function public.my_matches()
returns table (match_id uuid, matched_at timestamptz, seen boolean, last_body text, last_photo boolean, last_mine boolean, last_at timestamptz, unread integer,
  id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text, gender text, move_when text, move_date date,
  room_id uuid, room_title text, room_price integer, room_mine boolean)
language sql stable security definer set search_path = '' as $$
  select m.id, m.created_at, case when m.a = auth.uid() then m.a_seen else m.b_seen end,
    l.body, l.photo is not null, l.sender = auth.uid(), l.sent_at,
    (select count(*)::integer from public.messages n where n.match_id = m.id and n.sender <> auth.uid() and n.seq > case when m.a = auth.uid() then m.a_read else m.b_read end),
    p.user_id, p.name, extract(year from age(current_date, p.born))::integer, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    p.food, p.languages, p.bedtime, p.tidiness, p.guests, p.smoking, p.pets, p.work_from, nullif(p.gender, 'unsaid'), p.move_when, p.move_date,
    r.id, r.title, r.price, r.owner = auth.uid()
  from public.matches m
  join public.profiles p on p.user_id = case when m.a = auth.uid() then m.b else m.a end
  left join public.rooms r on r.id = m.room
  left join lateral (select * from public.messages x where x.match_id = m.id order by x.seq desc limit 1) l on true
  where auth.uid() in (m.a, m.b) and m.ended_at is null and not public.is_suspended(auth.uid())
  order by coalesce(l.sent_at, m.created_at) desc
  limit 200
$$;

-- For the badges: chats as before, plus requests waiting for my answer, news behind the bell, and whether I'm suspended.
create or replace function public.chat_pulse() returns jsonb
language sql stable security definer set search_path = '' as $$
  with mine as (select m.*, case when m.a = auth.uid() then m.a_seen else m.b_seen end as seen, case when m.a = auth.uid() then m.a_read else m.b_read end as read_to
    from public.matches m where auth.uid() in (m.a, m.b) and m.ended_at is null)
  select jsonb_build_object(
    'fresh', (select count(*) from mine where not seen),
    'unread', (select count(*) from mine join public.messages n on n.match_id = mine.id where n.sender <> auth.uid() and n.seq > mine.read_to),
    'requests', (select count(*) from public.room_requests q join public.rooms r on r.id = q.room where r.owner = auth.uid() and q.status = 'pending' and q.created_at > now() - interval '48 hours' and not public.is_suspended(q.seeker)),
    'notices', (select count(*) from public.notices n where n.to_user = auth.uid() and not n.seen),
    'suspended', public.is_suspended(auth.uid()),
    'mark', (select count(*) || '-' || coalesce(max((select max(n.seq) from public.messages n where n.match_id = mine.id)), 0) from mine))
$$;

-- Someone's other photos and the lines they wrote, for people who can already see them.
create or replace function public.homie_more(target uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('photos', coalesce(p.more_photos, '{}'), 'sunday', p.about_sunday, 'roommate', p.about_roommate, 'meal', p.about_meal)
  from public.profiles p left join public.profiles me on me.user_id = auth.uid()
  where p.user_id = target and auth.uid() is not null and (public.shows_homie(p, me)
    or exists (select 1 from public.matches m where m.a = least(auth.uid(), target) and m.b = greatest(auth.uid(), target) and m.ended_at is null)
    or exists (select 1 from public.room_requests q join public.rooms r on r.id = q.room where r.owner = auth.uid() and q.seeker = target and q.status = 'pending' and q.created_at > now() - interval '48 hours' and not public.is_blocked(target)))
$$;

-- ---------- Rooms ----------

-- Your own listings: read and change them directly. Status, and being hidden by us, change only through functions.
drop policy if exists "Read your own rooms" on public.rooms;
create policy "Read your own rooms" on public.rooms for select to authenticated using ((select auth.uid()) = owner);
drop policy if exists "Post your own rooms" on public.rooms;
create policy "Post your own rooms" on public.rooms for insert to authenticated with check ((select auth.uid()) = owner);
drop policy if exists "Change your own rooms" on public.rooms;
create policy "Change your own rooms" on public.rooms for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
grant select on public.rooms to authenticated;
grant insert (id, kind, title, city, area, transit, price, deposit, utilities, free_when, free_date, stay, features, photos, people, genders, food, languages, bedtime, tidiness, guests, smoking, pets, work_from, rules, about),
      update (kind, title, city, area, transit, price, deposit, utilities, free_when, free_date, stay, features, photos, people, genders, food, languages, bedtime, tidiness, guests, smoking, pets, work_from, rules, about)
  on public.rooms to authenticated;

create or replace function public.check_room() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at = now();
  if tg_op = 'INSERT' then
    if public.is_suspended(new.owner) then raise exception 'suspended' using errcode = '42501'; end if;
    if (select count(*) from public.rooms r where r.owner = new.owner) >= 10 then raise exception 'too many rooms' using errcode = '54000'; end if;
    if not exists (select 1 from public.profiles p where p.user_id = new.owner and p.name is not null and p.born is not null) then raise exception 'profile needed' using errcode = 'P0003'; end if;
  end if;
  return new;
end $$;
drop trigger if exists rooms_check on public.rooms;
create trigger rooms_check before insert or update on public.rooms for each row execute function public.check_room();

-- The deck: open rooms I haven't passed on or asked about.
create or replace function public.open_rooms() returns setof public.room_cards
language sql stable security definer set search_path = '' as $$
  select c.* from public.rooms r join public.room_cards c on c.id = r.id
  where auth.uid() is not null and r.owner <> auth.uid() and public.room_open(r) and not public.is_blocked(r.owner) and not public.is_suspended(auth.uid())
    and not exists (select 1 from public.room_passes x where x.user_id = auth.uid() and x.room = r.id)
    and not exists (select 1 from public.room_requests q where q.room = r.id and q.seeker = auth.uid() and q.status <> 'withdrawn' and (q.status = 'accepted' or q.created_at > now() - interval '30 days'))
  order by r.created_at desc
  limit 300
$$;

-- One room, for its own page. Open to visitors, so a shared link works. Then who the owner is stays out.
create or replace function public.see_room(target uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(c) - case when auth.uid() is null then array['owner', 'owner_name', 'owner_age', 'owner_photo', 'owner_hue'] else '{}'::text[] end
    || jsonb_build_object(
      'mine', r.owner is not distinct from auth.uid(),
      'saved', exists (select 1 from public.saved_rooms s where s.user_id = auth.uid() and s.room = r.id),
      'asked', (select case when q.status = 'pending' and q.created_at <= now() - interval '48 hours' then 'closed' else q.status end from public.room_requests q where q.room = r.id and q.seeker = auth.uid() and q.status <> 'withdrawn' order by q.created_at desc limit 1))
  from public.rooms r join public.room_cards c on c.id = r.id
  where r.id = target and (r.owner is not distinct from auth.uid() or (public.room_open(r) and not public.is_blocked(r.owner)))
$$;

create or replace function public.viewed_room(target uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.room_views (room, viewer) select r.id, auth.uid() from public.rooms r where r.id = target and auth.uid() is not null and r.owner <> auth.uid() and public.room_open(r) on conflict do nothing
$$;

create or replace function public.my_rooms()
returns table (room jsonb, views integer, requests integer, taken_down boolean)
language sql stable security definer set search_path = '' as $$
  select to_jsonb(c), (select count(*)::integer from public.room_views v where v.room = r.id),
    (select count(*)::integer from public.room_requests q where q.room = r.id and q.status = 'pending' and q.created_at > now() - interval '48 hours' and not public.is_suspended(q.seeker)), r.taken_down
  from public.rooms r join public.room_cards c on c.id = r.id where r.owner = auth.uid() order by r.created_at desc
$$;

-- Pausing or filling a room closes the requests still waiting, and tells those people gently.
create or replace function public.set_room_status(target uuid, now_is text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if now_is not in ('active', 'paused', 'filled') then return false; end if;
  update public.rooms r set status = now_is where r.id = target and r.owner = auth.uid();
  if not found then return false; end if;
  if now_is <> 'active' then
    with shut as (update public.room_requests q set status = 'closed', answered_at = now() where q.room = target and q.status = 'pending' returning q.seeker)
    insert into public.notices (to_user, kind, room) select seeker, 'closed', target from shut;
  end if;
  return true;
end $$;

create or replace function public.delete_room(target uuid) returns boolean
language sql security definer set search_path = '' as $$
  with gone as (delete from public.rooms r where r.id = target and r.owner = auth.uid() returning 1) select exists (select 1 from gone)
$$;

create or replace function public.pass_room(target uuid) returns void
language sql security definer set search_path = '' as $$
  insert into public.room_passes (user_id, room) select auth.uid(), r.id from public.rooms r where r.id = target and auth.uid() is not null on conflict do nothing
$$;
create or replace function public.unpass_room(target uuid) returns void
language sql security definer set search_path = '' as $$ delete from public.room_passes x where x.user_id = auth.uid() and x.room = target $$;
create or replace function public.forget_room_passes() returns void
language sql security definer set search_path = '' as $$ delete from public.room_passes x where x.user_id = auth.uid() $$;

create or replace function public.save_room(target uuid, keep boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if keep then insert into public.saved_rooms (user_id, room) select auth.uid(), r.id from public.rooms r where r.id = target and auth.uid() is not null on conflict do nothing;
  else delete from public.saved_rooms s where s.user_id = auth.uid() and s.room = target; end if;
end $$;
-- `open` is false once a room is paused, filled or hidden.
create or replace function public.my_saved_rooms() returns table (room jsonb, open boolean)
language sql stable security definer set search_path = '' as $$
  select to_jsonb(c), public.room_open(r) from public.saved_rooms s join public.rooms r on r.id = s.room join public.room_cards c on c.id = r.id
  where s.user_id = auth.uid() and not public.is_blocked(r.owner) order by s.created_at desc limit 200
$$;

-- ---------- Room requests ----------

create or replace function public.request_room(target uuid, words text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  r public.rooms;
  had public.room_requests;
begin
  if me is null then return 'gone'; end if;
  -- One request at a time from each person, so the daily limit always holds.
  perform pg_advisory_xact_lock(hashtextextended('ask' || me::text, 0));
  select * into r from public.rooms x where x.id = target for share;
  if not found or r.owner = me or not public.room_open(r) or public.is_blocked(r.owner) or public.is_suspended(me) then return 'gone'; end if;
  if exists (select 1 from public.matches m where m.a = least(me, r.owner) and m.b = greatest(me, r.owner) and m.ended_at is not null) then return 'gone'; end if;
  if not exists (select 1 from public.profiles p where p.user_id = me and p.name is not null and p.born is not null) then return 'profile'; end if;
  select * into had from public.room_requests q where q.room = target and q.seeker = me and q.status <> 'withdrawn' order by q.created_at desc limit 1;
  if found then
    if had.status = 'accepted' or (had.status = 'pending' and had.created_at > now() - interval '48 hours') then return 'sent'; end if;
    if had.created_at > now() - interval '30 days' then return 'later'; end if;
    update public.room_requests q set status = 'closed' where q.id = had.id and q.status = 'pending';
  end if;
  if (select count(*) from public.room_requests q where q.seeker = me and q.created_at > now() - interval '1 day') >= 15 then return 'too_many'; end if;
  insert into public.room_requests (room, seeker, note) values (target, me, nullif(btrim(words), ''));
  insert into public.notices (to_user, kind, who, room) values (r.owner, 'request', me, target);
  delete from public.room_passes x where x.user_id = me and x.room = target;
  return 'sent';
end $$;

-- Takes back a request nobody has answered. False when it's too late.
create or replace function public.withdraw_request(target uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.room_requests q set status = 'withdrawn', answered_at = now() where q.room = target and q.seeker = auth.uid() and q.status = 'pending';
  if not found then return false; end if;
  delete from public.notices n where n.kind = 'request' and n.who = auth.uid() and n.room = target and not n.seen;
  return true;
end $$;

-- Requests waiting for my answer, with what I may see of each person.
create or replace function public.incoming_requests()
returns table (request_id uuid, room_id uuid, room_title text, note text, asked_at timestamptz,
  id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text, gender text, move_when text, move_date date)
language sql stable security definer set search_path = '' as $$
  select q.id, r.id, r.title, q.note, q.created_at,
    p.user_id, p.name, case when w.whole then null else extract(year from age(current_date, p.born))::integer end, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    -- For a whole place, how someone lives and how old they are is not the landlord's to choose by.
    case when w.whole then null else p.food end, case when w.whole then null else p.languages end, case when w.whole then null else p.bedtime end, case when w.whole then null else p.tidiness end,
    case when w.whole then null else p.guests end, case when w.whole then null else p.smoking end, case when w.whole then null else p.pets end, case when w.whole then null else p.work_from end,
    null::text, p.move_when, p.move_date
  from public.room_requests q join public.rooms r on r.id = q.room join public.profiles p on p.user_id = q.seeker
  cross join lateral (select r.kind in ('apartment', 'house') as whole) w
  where r.owner = auth.uid() and q.status = 'pending' and q.created_at > now() - interval '48 hours'
    and not public.is_suspended(q.seeker) and not public.is_suspended(auth.uid()) and not public.is_blocked(q.seeker)
  order by q.created_at
$$;

-- Yes opens a chat. No just closes the request.
create or replace function public.answer_request(target uuid, yes boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  q public.room_requests;
  pair public.matches;
begin
  select x.* into q from public.room_requests x join public.rooms r on r.id = x.room where x.id = target and r.owner = me for update of x;
  if not found or yes is null or q.status <> 'pending' or q.created_at <= now() - interval '48 hours' or public.is_suspended(me) or public.is_suspended(q.seeker) or public.is_blocked(q.seeker) then return jsonb_build_object('result', 'gone'); end if;
  if not yes then
    update public.room_requests x set status = 'closed', answered_at = now() where x.id = target;
    insert into public.notices (to_user, kind, room) values (q.seeker, 'closed', q.room);
    return jsonb_build_object('result', 'closed');
  end if;
  perform pg_advisory_xact_lock(hashtextextended(least(me, q.seeker)::text || greatest(me, q.seeker)::text, 0));
  select * into pair from public.matches m where m.a = least(me, q.seeker) and m.b = greatest(me, q.seeker);
  if found and pair.ended_at is not null then return jsonb_build_object('result', 'gone'); end if;
  if found then update public.matches m set room = q.room where m.id = pair.id;
  -- The bell tells the seeker, so this isn't also announced as a match between homies.
  else insert into public.matches (a, b, a_seen, b_seen, room) values (least(me, q.seeker), greatest(me, q.seeker), true, true, q.room) returning * into pair; end if;
  update public.room_requests x set status = 'accepted', answered_at = now() where x.id = target;
  insert into public.notices (to_user, kind, who, room, match_id) values (q.seeker, 'accepted', me, q.room, pair.id);
  return jsonb_build_object('result', 'accepted', 'match', pair.id);
end $$;

-- Rooms I asked about. "closed" never says whether it was a no or ran out of time.
create or replace function public.sent_requests()
returns table (request_id uuid, status text, asked_at timestamptz, match_id uuid, room jsonb)
language sql stable security definer set search_path = '' as $$
  select q.id, case when q.status = 'pending' and q.created_at <= now() - interval '48 hours' then 'closed' else q.status end, q.created_at,
    (select m.id from public.matches m where q.status = 'accepted' and m.a = least(auth.uid(), r.owner) and m.b = greatest(auth.uid(), r.owner) and m.ended_at is null), to_jsonb(c)
  from public.room_requests q join public.rooms r on r.id = q.room join public.room_cards c on c.id = r.id
  where q.seeker = auth.uid() and q.status <> 'withdrawn' and not public.is_blocked(r.owner) order by q.created_at desc limit 100
$$;

-- ---------- Notifications ----------

-- Requests that ran out of time are closed here, which is also when the person hears about it.
create or replace function public.my_notices()
returns table (id bigint, kind text, seen boolean, created_at timestamptz, who_name text, room uuid, room_title text, story uuid, story_title text, match_id uuid)
language plpgsql security definer set search_path = '' as $$
begin
  with late as (update public.room_requests q set status = 'closed', answered_at = q.created_at + interval '48 hours'
    where q.seeker = auth.uid() and q.status = 'pending' and q.created_at <= now() - interval '48 hours' returning q.seeker, q.room, q.created_at)
  insert into public.notices (to_user, kind, room, created_at) select late.seeker, 'closed', late.room, late.created_at + interval '48 hours' from late;
  return query select n.id, n.kind, n.seen, n.created_at, p.name, r.id, r.title, s.id, s.title, m.id
    from public.notices n left join public.profiles p on p.user_id = n.who left join public.rooms r on r.id = n.room left join public.stories s on s.id = n.story
      left join public.matches m on m.id = n.match_id and m.ended_at is null
    where n.to_user = auth.uid() and (n.who is null or not public.is_blocked(n.who))
    order by n.created_at desc, n.id desc limit 100;
end $$;
create or replace function public.read_notices(up_to bigint) returns void
language sql security definer set search_path = '' as $$ update public.notices n set seen = true where n.to_user = auth.uid() and n.id <= up_to and not n.seen $$;

-- ---------- Blocked people, help and leaving ----------

create or replace function public.my_blocks() returns table (id uuid, name text)
language sql stable security definer set search_path = '' as $$
  select b.blocked, coalesce(p.name, 'Someone') from public.blocks b left join public.profiles p on p.user_id = b.blocked where b.blocker = auth.uid() order by b.created_at desc
$$;
-- They can see each other again. An ended match stays ended.
create or replace function public.unblock(target uuid) returns void
language sql security definer set search_path = '' as $$ delete from public.blocks b where b.blocker = auth.uid() and b.blocked = target $$;

create or replace function public.ask_for_help(message text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'log in first' using errcode = '42501'; end if;
  if (select count(*) from public.help_messages h where h.from_user = auth.uid() and h.created_at > now() - interval '1 day') >= 10 then raise exception 'too many messages' using errcode = '54000'; end if;
  insert into public.help_messages (from_user, words) values (auth.uid(), btrim(message));
end $$;

create or replace function public.my_account() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('admin', exists (select 1 from public.admins a where a.user_id = auth.uid()), 'suspended', (select s.why from public.suspensions s where s.user_id = auth.uid()))
$$;

-- Every file I ever added, so they can be deleted along with my account.
create or replace function public.my_files() returns table (bucket text, name text)
language sql stable security definer set search_path = '' as $$
  select o.bucket_id::text, o.name::text from storage.objects o
  where auth.uid() is not null and ((o.bucket_id in ('photos', 'room-photos', 'story-photos') and split_part(o.name, '/', 1) = auth.uid()::text) or (o.bucket_id = 'chat-photos' and split_part(o.name, '/', 2) = auth.uid()::text))
$$;

-- ---------- Stories ----------

create or replace view public.story_cards as
  select s.id, s.author, s.status, s.title, s.body, s.city, s.tags, s.photo, s.created_at, a.name as author_name, b.name as mate_name,
    (select count(*)::integer from public.story_likes l where l.story = s.id) as likes
  from public.stories s left join public.profiles a on a.user_id = s.author left join public.profiles b on b.user_id = s.mate;
revoke all on public.story_cards from public, anon, authenticated;

-- Everyone can read stories, even without an account. First names only.
create or replace function public.shown_stories(only_one uuid default null)
returns table (id uuid, title text, body text, city text, tags text[], photo text, created_at timestamptz, author_name text, mate_name text, likes integer, liked boolean, mine boolean)
language sql stable security definer set search_path = '' as $$
  select c.id, c.title, c.body, c.city, c.tags, c.photo, c.created_at, c.author_name, c.mate_name, c.likes,
    exists (select 1 from public.story_likes l where l.story = c.id and l.user_id = auth.uid()), s.author is not distinct from auth.uid()
  from public.stories s join public.story_cards c on c.id = s.id
  where public.story_open(s) and not public.is_blocked(s.author) and (only_one is null or s.id = only_one)
  order by s.created_at desc limit 100
$$;
-- Mine, and ones waiting for me to say yes.
create or replace function public.my_stories()
returns table (id uuid, title text, body text, city text, tags text[], photo text, created_at timestamptz, author_name text, mate_name text, likes integer, status text, mine boolean)
language sql stable security definer set search_path = '' as $$
  select c.id, c.title, c.body, c.city, c.tags, c.photo, c.created_at, c.author_name, c.mate_name, c.likes, case when s.taken_down then 'hidden' else s.status end, s.author = auth.uid()
  from public.stories s join public.story_cards c on c.id = s.id
  where s.author = auth.uid() or (s.mate = auth.uid() and s.status <> 'declined' and not s.taken_down and not public.is_blocked(s.author)) order by s.created_at desc
$$;
create or replace function public.post_story(new_id uuid, heading text, words text, place text, labels text[], picture text, homie uuid default null) returns text
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null or public.is_suspended(me) then return 'gone'; end if;
  if exists (select 1 from public.stories s where s.id = new_id and s.author = me) then return 'sent'; end if;
  if not exists (select 1 from public.profiles p where p.user_id = me and p.name is not null) then return 'profile'; end if;
  if (select count(*) from public.stories s where s.author = me and s.created_at > now() - interval '1 day') >= 5 then return 'too_many'; end if;
  -- Only someone I've matched with can be tagged.
  if homie is not null and not exists (select 1 from public.matches m where m.a = least(me, homie) and m.b = greatest(me, homie) and m.ended_at is null) then return 'gone'; end if;
  insert into public.stories (id, author, mate, status, title, body, city, tags, photo) values (new_id, me, homie, case when homie is null then 'shown' else 'waiting' end, btrim(heading), btrim(words), place, coalesce(labels, '{}'), picture);
  if homie is not null then insert into public.notices (to_user, kind, who, story) values (homie, 'story_ask', me, new_id); end if;
  return 'sent';
end $$;
create or replace function public.answer_story(target uuid, yes boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare writer uuid;
begin
  update public.stories s set status = case when yes then 'shown' else 'declined' end where s.id = target and s.mate = auth.uid() and s.status = 'waiting' returning s.author into writer;
  if not found then return false; end if;
  insert into public.notices (to_user, kind, who, story) values (writer, case when yes then 'story_yes' else 'story_no' end, auth.uid(), target);
  return true;
end $$;
-- The author can take the tag off, and then it no longer needs a yes. A tagged person can take themselves off at any time.
create or replace function public.untag_story(target uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.stories s set mate = null, status = 'shown' where s.id = target and s.mate is not null and (s.author = auth.uid() or (s.mate = auth.uid() and s.status = 'shown'));
  return found;
end $$;
create or replace function public.delete_story(target uuid) returns text
language sql security definer set search_path = '' as $$ delete from public.stories s where s.id = target and s.author = auth.uid() returning coalesce(s.photo, '') $$;
create or replace function public.like_story(target uuid, likes boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if likes then insert into public.story_likes (story, user_id) select s.id, auth.uid() from public.stories s where s.id = target and auth.uid() is not null and public.story_open(s) on conflict do nothing;
  else delete from public.story_likes l where l.story = target and l.user_id = auth.uid(); end if;
end $$;

-- ---------- Reports about a room or a story ----------

create or replace function public.report_thing(what text, target uuid, why text, words text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare person uuid;
begin
  if what = 'room' then select r.owner into person from public.rooms r where r.id = target;
  elsif what = 'story' then select s.author into person from public.stories s where s.id = target; end if;
  if auth.uid() is null or person is null or person = auth.uid() then raise exception 'nothing to report' using errcode = '23514'; end if;
  if (select count(*) from public.reports r where r.reporter = auth.uid() and r.created_at > now() - interval '1 day') >= 20 then raise exception 'too many reports' using errcode = '54000'; end if;
  insert into public.reports (reporter, reported, room, story, reason, details) values (auth.uid(), person, case when what = 'room' then target end, case when what = 'story' then target end, why, nullif(btrim(words), ''));
  -- Stories are open to the whole internet, so three different people reporting one hides it until we've looked.
  if what = 'story' and (select count(distinct r.reporter) from public.reports r where r.story = target and r.handled_at is null) >= 3 then update public.stories s set taken_down = true where s.id = target; end if;
end $$;

-- ---------- Admin ----------

create or replace function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.need_admin();
  return jsonb_build_object(
    'people', (select count(*) from auth.users), 'joined_week', (select count(*) from auth.users u where u.created_at > now() - interval '7 days'),
    'profiles', (select count(*) from public.profiles p where p.name is not null), 'matches', (select count(*) from public.matches),
    'rooms', (select count(*) from public.rooms r where r.status = 'active' and not r.taken_down), 'requests', (select count(*) from public.room_requests),
    'messages_day', (select count(*) from public.messages m where m.sent_at > now() - interval '1 day'), 'stories', (select count(*) from public.stories s where s.status = 'shown' and not s.taken_down),
    'reports_open', (select count(*) from public.reports r where r.handled_at is null), 'help_open', (select count(*) from public.help_messages h where h.handled_at is null));
end $$;
create or replace function public.admin_reports(done boolean default false)
returns table (id uuid, created_at timestamptz, reason text, details text, handled_at timestamptz, reporter_name text, reported uuid, reported_name text, reported_email text, times integer, suspended boolean,
  room uuid, room_title text, room_down boolean, story uuid, story_title text, story_body text, story_down boolean, chat boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.need_admin();
  return query select r.id, r.created_at, r.reason, r.details, r.handled_at, a.name, r.reported, b.name, u.email::text, (select count(*)::integer from public.reports x where x.reported = r.reported), public.is_suspended(r.reported),
      o.id, o.title, o.taken_down, s.id, s.title, s.body, s.taken_down, r.match_id is not null
    from public.reports r left join public.profiles a on a.user_id = r.reporter left join public.profiles b on b.user_id = r.reported left join auth.users u on u.id = r.reported
      left join public.rooms o on o.id = r.room left join public.stories s on s.id = r.story
    where (r.handled_at is not null) = done order by r.created_at desc limit 200;
end $$;
-- The last messages in a chat that one of the two people reported. Never any other chat. Each look is written down.
create or replace function public.admin_report_chat(report uuid) returns table (from_reported boolean, body text, photo boolean, sent_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.need_admin();
  insert into public.admin_log (admin, what, target) values (auth.uid(), 'read reported chat', report);
  return query select n.sender = r.reported, n.body, n.photo is not null, n.sent_at from public.reports r join public.messages n on n.match_id = r.match_id where r.id = report and n.sent_at <= r.created_at + interval '1 day' order by n.seq desc limit 30;
end $$;
create or replace function public.admin_people(search text)
returns table (id uuid, email text, name text, created_at timestamptz, last_seen timestamptz, rooms integer, times integer, suspended text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.need_admin();
  return query select u.id, u.email::text, p.name, u.created_at, u.last_sign_in_at, (select count(*)::integer from public.rooms r where r.owner = u.id), (select count(*)::integer from public.reports x where x.reported = u.id), s.why
    from auth.users u left join public.profiles p on p.user_id = u.id left join public.suspensions s on s.user_id = u.id
    where search = '' or strpos(lower(u.email), lower(search)) > 0 or strpos(lower(p.name), lower(search)) > 0 or u.id::text = search order by u.created_at desc limit 50;
end $$;
create or replace function public.admin_rooms(search text)
returns table (id uuid, title text, city text, price integer, status text, taken_down boolean, created_at timestamptz, owner uuid, owner_name text, times integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.need_admin();
  return query select r.id, r.title, r.city, r.price, r.status, r.taken_down, r.created_at, r.owner, p.name, (select count(*)::integer from public.reports x where x.room = r.id)
    from public.rooms r left join public.profiles p on p.user_id = r.owner where search = '' or strpos(lower(r.title), lower(search)) > 0 or strpos(r.city, lower(search)) > 0 or r.id::text = search order by r.created_at desc limit 50;
end $$;
create or replace function public.admin_stories()
returns table (id uuid, title text, body text, author_name text, status text, taken_down boolean, created_at timestamptz, times integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.need_admin();
  return query select s.id, s.title, s.body, p.name, s.status, s.taken_down, s.created_at, (select count(*)::integer from public.reports x where x.story = s.id) from public.stories s left join public.profiles p on p.user_id = s.author order by s.created_at desc limit 100;
end $$;
create or replace function public.admin_help() returns table (id uuid, words text, created_at timestamptz, name text, email text)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.need_admin();
  return query select h.id, h.words, h.created_at, p.name, u.email::text from public.help_messages h left join public.profiles p on p.user_id = h.from_user left join auth.users u on u.id = h.from_user where h.handled_at is null order by h.created_at limit 100;
end $$;
-- Everything an admin can do. Each one is written down.
create or replace function public.admin_do(what text, target uuid, why text default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare did boolean;
begin
  perform public.need_admin();
  case what
    when 'suspend' then
      if exists (select 1 from public.admins a where a.user_id = target) then return false; end if;
      insert into public.suspensions (user_id, why) values (target, btrim(why)) on conflict (user_id) do update set why = excluded.why;
      did := true;
    when 'restore' then delete from public.suspensions s where s.user_id = target; did := found;
    when 'hide room' then update public.rooms r set taken_down = true where r.id = target; did := found;
    when 'show room' then update public.rooms r set taken_down = false where r.id = target; did := found;
    when 'hide story' then update public.stories s set taken_down = true where s.id = target; did := found;
    when 'show story' then update public.stories s set taken_down = false where s.id = target; did := found;
    when 'close report' then update public.reports r set handled_at = now() where r.id = target; did := found;
    when 'close help' then update public.help_messages h set handled_at = now() where h.id = target; did := found;
    else return false;
  end case;
  insert into public.admin_log (admin, what, target) values (auth.uid(), what, target);
  return did;
end $$;

-- ---------- Photos ----------

-- Someone's photos open for people who see them in the deck, for their matches, for the owner they asked, and, the main one only, for anyone looking at their open room.
create or replace function public.is_homie_photo(file text) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.profiles p left join public.profiles me on me.user_id = auth.uid()
    where p.user_id::text = split_part(file, '/', 1) and not public.is_blocked(p.user_id) and (
      ((p.photo = file or file = any (p.more_photos)) and (public.shows_homie(p, me)
        or exists (select 1 from public.matches m where m.a = least(auth.uid(), p.user_id) and m.b = greatest(auth.uid(), p.user_id) and m.ended_at is null)
        or exists (select 1 from public.room_requests q join public.rooms r on r.id = q.room where r.owner = auth.uid() and q.seeker = p.user_id and q.status = 'pending' and q.created_at > now() - interval '48 hours')))
      or (p.photo = file and exists (select 1 from public.rooms r where r.owner = p.user_id and public.room_open(r)))))
$$;

create or replace function public.is_room_photo(file text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.rooms r where r.owner::text = split_part(file, '/', 1) and file = any (r.photos) and not public.is_blocked(r.owner)
    and (public.room_open(r) or exists (select 1 from public.room_requests q where q.room = r.id and q.seeker = auth.uid())))
$$;
create or replace function public.is_story_photo(file text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stories s where s.author::text = split_part(file, '/', 1) and s.photo = file and not public.is_blocked(s.author) and (public.story_open(s) or (s.mate = auth.uid() and not s.taken_down)))
$$;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('room-photos', 'room-photos', false, 1048576, array['image/jpeg']), ('story-photos', 'story-photos', false, 1048576, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "Open photos of rooms" on storage.objects;
create policy "Open photos of rooms" on storage.objects for select to anon, authenticated using (bucket_id = 'room-photos' and public.is_room_photo(name));
drop policy if exists "Open photos of stories" on storage.objects;
create policy "Open photos of stories" on storage.objects for select to anon, authenticated using (bucket_id = 'story-photos' and public.is_story_photo(name));
drop policy if exists "Open your own room and story photos" on storage.objects;
create policy "Open your own room and story photos" on storage.objects for select to authenticated using (bucket_id in ('room-photos', 'story-photos') and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Add your own room and story photos" on storage.objects;
create policy "Add your own room and story photos" on storage.objects for insert to authenticated with check (bucket_id in ('room-photos', 'story-photos') and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Delete your own room and story photos" on storage.objects;
create policy "Delete your own room and story photos" on storage.objects for delete to authenticated using (bucket_id in ('room-photos', 'story-photos') and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------- Who may call what ----------

-- New functions are open to everyone until closed.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as name, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in (
    'is_suspended', 'is_blocked', 'room_open', 'story_open', 'need_admin', 'shows_homie', 'chat_mate', 'check_room',
    'swipe', 'my_matches', 'chat_pulse', 'homie_more', 'open_rooms', 'see_room', 'viewed_room', 'my_rooms', 'set_room_status', 'delete_room', 'pass_room', 'unpass_room', 'forget_room_passes', 'save_room', 'my_saved_rooms',
    'request_room', 'withdraw_request', 'incoming_requests', 'answer_request', 'sent_requests', 'my_notices', 'read_notices', 'my_blocks', 'unblock', 'ask_for_help', 'my_account', 'my_files',
    'shown_stories', 'my_stories', 'post_story', 'answer_story', 'untag_story', 'delete_story', 'like_story', 'report_thing',
    'admin_overview', 'admin_reports', 'admin_report_chat', 'admin_people', 'admin_rooms', 'admin_stories', 'admin_help', 'admin_do', 'is_homie_photo', 'is_room_photo', 'is_story_photo')
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.name);
    -- Helpers stay closed: only the functions above use them.
    if f.proname not in ('is_suspended', 'is_blocked', 'room_open', 'story_open', 'need_admin', 'shows_homie', 'chat_mate', 'check_room') then
      execute format('grant execute on function %s to authenticated', f.name);
    end if;
    -- What visitors can open: a shared room, stories, and their photos.
    if f.proname in ('see_room', 'shown_stories', 'is_room_photo', 'is_story_photo') then execute format('grant execute on function %s to anon', f.name); end if;
  end loop;
end $$;
commit;

notify pgrst, 'reload schema';
