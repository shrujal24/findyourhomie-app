-- Phone notifications, everyone's own line on their card, and telling someone in style when their room request is accepted.
-- Safe to run twice. Run it in Supabase: SQL Editor, paste, Run. Nobody's answers, matches or messages change.
begin;

-- ---------- Phone notifications ----------

-- One row for each phone or browser that said yes. The address is private to us: whoever holds it could ring that phone.
create table if not exists public.push_devices (
  endpoint text primary key check (char_length(endpoint) between 10 and 1000),
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null check (char_length(p256dh) between 80 and 100),
  auth text not null check (char_length(auth) between 20 and 30),
  created_at timestamptz not null default now()
);
create index if not exists push_devices_user on public.push_devices (user_id, created_at desc);
alter table public.push_devices enable row level security;
revoke all on public.push_devices from public, anon, authenticated;

-- So nothing is ever announced twice.
alter table public.notices add column if not exists pushed boolean not null default false;
alter table public.messages add column if not exists pushed boolean not null default false;

-- Turns notifications on for this phone. If someone else was signed in on it before, it now belongs to me.
create or replace function public.save_push_device(address text, key text, secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'signed out' using errcode = '42501'; end if;
  insert into public.push_devices as d (endpoint, user_id, p256dh, auth) values (address, auth.uid(), key, secret)
    on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  -- Ten each is plenty. The oldest go first.
  delete from public.push_devices d where d.endpoint in (select x.endpoint from public.push_devices x where x.user_id = auth.uid() order by x.created_at desc offset 10);
end $$;

create or replace function public.drop_push_device(address text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_devices d where d.endpoint = address and d.user_id = auth.uid()
$$;

-- For our server only. What `actor` just did that someone should hear about, once for each of their phones.
-- It never includes what a message says. Blocked, suspended and ended chats stay silent, and so does a "no".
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
    select d.endpoint, d.p256dh, d.auth, n.kind, p.name, r.title, coalesce(n.match_id, n.room, n.story), 1
    from mine n join public.push_devices d on d.user_id = n.to_user join public.profiles p on p.user_id = actor left join public.rooms r on r.id = n.room
    where n.kind in ('match', 'request', 'accepted', 'story_ask', 'story_yes')
      and not public.is_suspended(actor) and not public.is_suspended(n.to_user)
      and not exists (select 1 from public.blocks x where (x.blocker, x.blocked) in ((actor, n.to_user), (n.to_user, actor)));
  end if;
end $$;

-- For our server only: phones that no longer answer.
create or replace function public.forget_push_devices(addresses text[]) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_devices d where d.endpoint = any (addresses)
$$;

-- ---------- Everyone's own line on their card ----------

-- The deck as before, plus the first line someone finished about themselves. Anyone who sees the card could already
-- read it on the full profile.
drop function if exists public.homies();
create function public.homies()
returns table (id uuid, name text, age integer, photo text, photo_hue smallint, areas text[], budget_min integer, budget_max integer,
  food text[], languages text[], bedtime text, tidiness text, guests text, smoking text, pets text, work_from text, gender text, move_when text, move_date date,
  line_about text, line text)
language sql stable security definer set search_path = '' as $$
  select p.user_id, p.name, extract(year from age(current_date, p.born))::integer, p.photo, p.photo_hue, p.areas, p.budget_min, p.budget_max,
    p.food, p.languages, p.bedtime, p.tidiness, p.guests, p.smoking, p.pets, p.work_from, nullif(p.gender, 'unsaid'), p.move_when, p.move_date,
    case when p.about_roommate is not null then 'roommate' when p.about_sunday is not null then 'sunday' when p.about_meal is not null then 'meal' end,
    coalesce(p.about_roommate, p.about_sunday, p.about_meal)
  from public.profiles p left join public.profiles me on me.user_id = auth.uid()
  where public.shows_homie(p, me)
    and not exists (select 1 from public.swipes s where s.from_user = auth.uid() and s.to_user = p.user_id)
    and not exists (select 1 from public.matches m where m.a = least(auth.uid(), p.user_id) and m.b = greatest(auth.uid(), p.user_id))
  order by p.created_at desc
  limit 200
$$;

-- ---------- An accepted request ----------

-- As before, except that the seeker's chat starts as new, so the app can celebrate it with them once.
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
  if found then update public.matches m set room = q.room, a_seen = m.a = me, b_seen = m.b = me where m.id = pair.id;
  else insert into public.matches as m (a, b, a_seen, b_seen, room) values (least(me, q.seeker), greatest(me, q.seeker), me < q.seeker, q.seeker < me, q.room) returning * into pair; end if;
  update public.room_requests x set status = 'accepted', answered_at = now() where x.id = target;
  insert into public.notices (to_user, kind, who, room, match_id) values (q.seeker, 'accepted', me, q.room, pair.id);
  return jsonb_build_object('result', 'accepted', 'match', pair.id);
end $$;

-- ---------- Who may call what ----------

-- New functions are open to everyone until closed.
revoke all on function public.save_push_device(text, text, text), public.drop_push_device(text), public.take_pushes(uuid, boolean), public.forget_push_devices(text[]),
  public.homies(), public.answer_request(uuid, boolean) from public, anon, authenticated;
grant execute on function public.save_push_device(text, text, text), public.drop_push_device(text), public.homies(), public.answer_request(uuid, boolean) to authenticated;
grant execute on function public.take_pushes(uuid, boolean), public.forget_push_devices(text[]) to service_role;
commit;

notify pgrst, 'reload schema';
