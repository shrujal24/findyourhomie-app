-- Homie requests: when someone taps Homie on you, you hear about it and can answer.
-- Until now nobody could find out who picked them, and the app said so. So picks made before this script stay private:
-- only ones made after it count as requests.
-- The app asks for this with "tell" and "likes". A version that doesn't know about it yet keeps working as before.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. Nobody's answers, matches or chats change.
begin;

-- False for picks made while they were still private.
alter table public.swipes add column if not exists told boolean not null default false;

alter table public.notices drop constraint if exists notices_kind_check;
alter table public.notices add constraint notices_kind_check check (kind in ('match', 'request', 'accepted', 'closed', 'story_ask', 'story_yes', 'story_no', 'homie'));

-- Swiping as before. A yes now tells the other person, once, unless they have already answered or can't see whoever it is.
drop function if exists public.swipe(uuid, boolean);
create or replace function public.swipe(target uuid, likes boolean, tell boolean default false) returns jsonb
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
  insert into public.swipes as s (from_user, to_user, likes, told) values (me, target, swipe.likes, swipe.likes and coalesce(tell, false))
    on conflict (from_user, to_user) do update set likes = excluded.likes, told = excluded.told, created_at = now();
  -- Their request, if there was one, is answered now.
  update public.notices n set seen = true where n.to_user = me and n.who = target and n.kind = 'homie' and not n.seen;
  if swipe.likes and exists (select 1 from public.swipes s where s.from_user = target and s.to_user = me and s.likes) then
    insert into public.matches as m (a, b, a_seen, b_seen) values (least(me, target), greatest(me, target), me < target, target < me) returning * into pair;
    insert into public.notices (to_user, kind, who, match_id) values (target, 'match', me, pair.id);
    return jsonb_build_object('result', 'match', 'match', pair.id);
  end if;
  if swipe.likes and tell
    and not exists (select 1 from public.swipes s where s.from_user = target and s.to_user = me)
    and not exists (select 1 from public.notices n where n.to_user = target and n.who = me and n.kind = 'homie')
    -- The rest of what makes someone visible is the same both ways, and was checked above.
    and exists (select 1 from public.profiles p where p.user_id = me and p.looking_status <> 'found' and p.intents && array['need', 'together'] and p.name is not null and p.areas is not null and p.born <= current_date - interval '18 years')
  then insert into public.notices (to_user, kind, who) values (target, 'homie', me); end if;
  return jsonb_build_object('result', 'saved');
end $$;

-- Takes a swipe back. One nobody has heard about yet leaves no trace. Otherwise it is only remembered so that
-- changing one's mind again and again can't ring a phone twice.
create or replace function public.undo_swipe(target uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(least(auth.uid(), target)::text || greatest(auth.uid(), target)::text, 0));
  if exists (select 1 from public.matches m where m.a = least(auth.uid(), target) and m.b = greatest(auth.uid(), target)) then return false; end if;
  delete from public.swipes s where s.from_user = auth.uid() and s.to_user = target;
  delete from public.notices n where n.to_user = target and n.who = auth.uid() and n.kind = 'homie' and not n.seen and not n.pushed;
  update public.notices n set seen = true where n.to_user = target and n.who = auth.uid() and n.kind = 'homie' and not n.seen;
  return true;
end $$;

-- Who is waiting for my answer, the newest first, with what I could see of them in the deck.
create or replace function public.homie_requests()
returns table (id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text, gender text, move_when text, move_date date, asked_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.name, extract(year from age(current_date, p.born))::integer, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    p.food, p.languages, p.bedtime, p.tidiness, p.guests, p.smoking, p.pets, p.work_from, nullif(p.gender, 'unsaid'), p.move_when, p.move_date, s.created_at
  from public.swipes s join public.profiles p on p.user_id = s.from_user left join public.profiles me on me.user_id = auth.uid()
  where s.to_user = auth.uid() and s.likes and s.told and public.shows_homie(p, me)
    and not exists (select 1 from public.swipes mine where mine.from_user = auth.uid() and mine.to_user = s.from_user)
    and not exists (select 1 from public.matches m where m.a = least(auth.uid(), s.from_user) and m.b = greatest(auth.uid(), s.from_user))
  order by s.created_at desc
  limit 100
$$;

-- As before, plus "homies", which changes whenever those requests do.
create or replace function public.chat_pulse() returns jsonb
language sql stable security definer set search_path = '' as $$
  with mine as (select m.*, case when m.a = auth.uid() then m.a_seen else m.b_seen end as seen, case when m.a = auth.uid() then m.a_read else m.b_read end as read_to
    from public.matches m where auth.uid() in (m.a, m.b) and m.ended_at is null)
  select jsonb_build_object(
    'fresh', (select count(*) from mine where not seen),
    'unread', (select count(*) from mine join public.messages n on n.match_id = mine.id where n.sender <> auth.uid() and n.seq > mine.read_to),
    'requests', (select count(*) from public.room_requests q join public.rooms r on r.id = q.room where r.owner = auth.uid() and q.status = 'pending' and q.created_at > now() - interval '48 hours' and not public.is_suspended(q.seeker)),
    'homies', (select count(*) || '.' || coalesce(extract(epoch from max(h.asked_at))::bigint, 0) from public.homie_requests() h),
    'notices', (select count(*) from public.notices n where n.to_user = auth.uid() and not n.seen),
    'suspended', public.is_suspended(auth.uid()),
    'mark', (select count(*) || '-' || coalesce(max((select max(n.seq) from public.messages n where n.match_id = mine.id)), 0) from mine))
$$;

-- As before. With "likes", homie requests too, each while it stands: not once it was taken back, or I passed.
drop function if exists public.my_notices();
create or replace function public.my_notices(likes boolean default false)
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
      and (n.kind <> 'homie' or (my_notices.likes and exists (select 1 from public.swipes w where w.from_user = n.who and w.to_user = n.to_user and w.likes and w.told)
        and not exists (select 1 from public.swipes w where w.from_user = n.to_user and w.to_user = n.who)))
    order by n.created_at desc, n.id desc limit 100;
end $$;

-- For our server only, as before. A homie request rings too.
create or replace function public.take_pushes(actor uuid, chats boolean)
returns table (endpoint text, p256dh text, auth text, kind text, who text, room text, about uuid, many integer)
language plpgsql security definer set search_path = '' as $$
begin
  if chats then
    return query
    with mine as (
      update public.messages n set pushed = true where n.sender = actor and not n.pushed and n.sent_at > now() - interval '10 minutes' returning n.match_id, n.seq
    ), unread as (
      select m.id, case when m.a = actor then m.b else m.a end as to_user, count(*)::integer as many
      from mine join public.matches m on m.id = mine.match_id
      -- Someone with the chat open has read it already.
      where m.ended_at is null and mine.seq > case when m.a = actor then m.b_read else m.a_read end
      group by m.id
    )
    select d.endpoint, d.p256dh, d.auth, 'message'::text, p.name, null::text, u.id, u.many
    from unread u join public.push_devices d on d.user_id = u.to_user join public.profiles p on p.user_id = actor
    where not public.is_suspended(actor) and not public.is_suspended(u.to_user);
  else
    return query
    with mine as (
      update public.notices n set pushed = true where n.who = actor and not n.pushed and not n.seen and n.created_at > now() - interval '10 minutes' returning n.*
    )
    select d.endpoint, d.p256dh, d.auth, n.kind, p.name, r.title, coalesce(n.match_id, n.room, n.story, n.who), 1
    from mine n join public.push_devices d on d.user_id = n.to_user join public.profiles p on p.user_id = actor left join public.rooms r on r.id = n.room
    where n.kind in ('match', 'request', 'accepted', 'story_ask', 'story_yes', 'homie')
      and not public.is_suspended(actor) and not public.is_suspended(n.to_user)
      and not exists (select 1 from public.blocks x where (x.blocker, x.blocked) in ((actor, n.to_user), (n.to_user, actor)));
  end if;
end $$;

-- New functions are open to everyone until closed. The others keep the rights they had.
revoke all on function public.homie_requests(), public.swipe(uuid, boolean, boolean), public.my_notices(boolean) from public, anon, authenticated;
grant execute on function public.homie_requests(), public.swipe(uuid, boolean, boolean), public.my_notices(boolean) to authenticated;
notify pgrst, 'reload schema';
commit;
