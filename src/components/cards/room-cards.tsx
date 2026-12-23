import { Bookmark, CalendarDays, FileText, MapPin, TrainFront } from "lucide-react";
import { RoomArt } from "@/components/brand/room-art";
import { Avatar } from "@/components/ui/avatar";
import { LifestyleChips, StickerChip } from "@/components/ui/chips";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { compare, money, housemates } from "@/lib/filters";
import { homieById } from "@/lib/mock-data";
import type { Room } from "@/lib/types";
import { Fact } from "./fact";
import { HabitList } from "./habit-list";
import { MatchBadge } from "./match-badge";

type SaveProps = { saved: boolean; onSave: () => void };

/** Bookmark and match badge, side by side in the photo's top right corner. */
function CornerActions({ room, saved, onSave, small = false }: SaveProps & { room: Room; small?: boolean }) {
  return (
    <div className="absolute top-5 right-5 z-10 flex items-center gap-2">
      <button
        type="button"
        aria-pressed={saved}
        aria-label={`Save ${room.title}`}
        onClick={onSave}
        className="grid size-11 place-items-center rounded-full bg-surface text-ink shadow-sticker transition active:scale-90"
      >
        <Bookmark size={21} className={cn("transition", saved && "fill-accent text-accent")} aria-hidden="true" />
      </button>
      {room.match !== null && <MatchBadge value={room.match} size={small ? "sm" : "md"} className="pointer-events-none" />}
    </div>
  );
}

function RoomPhoto({ room, className, tall, priority }: { room: Room; className?: string; tall?: boolean; priority?: boolean }) {
  return (
    <div className={cn("relative", className)}>
      <Photo photo={room.photo} alt={`Photo of ${room.title}`} sizes="(min-width: 768px) 400px, 100vw" priority={priority} className="size-full rounded-panel" fallback={<RoomArt look={room.look} tall={tall} className="size-full" />} />
      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink px-3 py-1 text-small font-semibold text-surface">{room.type}</span>
    </div>
  );
}

function Price({ room }: { room: Room }) {
  return (
    <p className="font-display text-heading leading-tight font-semibold">
      {money(room.price)}
      <span className="font-sans text-body font-normal text-ink-soft"> / month{room.utilities && " with utilities"}</span>
    </p>
  );
}

function RoomFacts({ room }: { room: Room }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
      <Fact icon={<MapPin size={16} />}>{room.area}</Fact>
      <Fact icon={<CalendarDays size={16} />}>{room.moveIn}</Fact>
    </ul>
  );
}

function Housemates({ room }: { room: Room }) {
  if (room.household.length === 0) return <p className="text-small text-ink-soft">The whole place is yours</p>;
  const people = room.household.map(homieById);
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="flex shrink-0 -space-x-2">
        {people.map((p) => <Avatar key={p.id} person={p} size={30} className="border-2 border-surface" />)}
      </span>
      <span className="truncate text-small">Live with {new Intl.ListFormat("en-CA").format(people.map((p) => p.name))}</span>
    </div>
  );
}

/** Shared lifestyle, or features for a whole unit, where there is nobody to match with. */
function RoomChips({ room }: { room: Room }) {
  const list = "gap-2 [@container(max-height:520px)]:*:nth-3:nth-last-2:hidden";
  if (room.household.length === 0)
    return (
      <div>
        <h3 className="mb-2 text-small font-semibold [@container(max-height:380px)]:hidden">What you get</h3>
        <ul className={cn("flex flex-wrap", list)}>{room.features.map((f) => <li key={f}><StickerChip label={f} size="sm" /></li>)}</ul>
      </div>
    );
  return (
    <div>
      <h3 className="mb-2 text-small font-semibold [@container(max-height:380px)]:hidden">Where you match</h3>
      <LifestyleChips ids={compare(room.lifestyle).shared} shared size="sm" max={4} className={list} />
    </div>
  );
}

export function RoomSwipeCard({ room, onOpen, saved, onSave }: { room: Room; onOpen?: () => void } & SaveProps) {
  return (
    <article className="relative h-full rounded-card bg-surface shadow-card [container-type:size]">
      <div className="flex h-full flex-col p-2">
        <RoomPhoto room={room} tall priority className="h-[41%] shrink-0 [@container(min-height:560px)]:h-1/2 [@container(min-height:700px)]:h-[58%] [@container(max-height:380px)]:h-[34%]" />
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden px-2 pt-3 pb-2 [@container(max-height:470px)]:gap-1 [@container(max-height:470px)]:pt-2">
          <div>
            <Price room={room} />
            <h2 className="truncate font-sans text-body font-semibold">{room.title}</h2>
            <RoomFacts room={room} />
          </div>
          <div className="shrink-0 [@container(max-height:400px)]:hidden [@container(min-height:520px)]:rounded-control [@container(min-height:520px)]:bg-surface-warm [@container(min-height:520px)]:px-3 [@container(min-height:520px)]:py-2"><Housemates room={room} /></div>
          <RoomChips room={room} />
        </div>
      </div>
      {onOpen && <button type="button" onClick={onOpen} aria-label={`See details for ${room.title}`} className="absolute inset-0 rounded-card" />}
      <CornerActions room={room} saved={saved} onSave={onSave} />
    </article>
  );
}

export function RoomCard({ room, onOpen, saved, onSave }: { room: Room; onOpen: () => void } & SaveProps) {
  return (
    <article className="relative flex flex-col rounded-card bg-surface p-2 shadow-card transition has-[>button:active]:scale-[0.99]">
      <RoomPhoto room={room} className="aspect-[16/10]" />
      <div className="px-2 pt-3 pb-2">
        <Price room={room} />
        <h2 className="truncate font-sans text-body font-semibold">{room.title}</h2>
        <RoomFacts room={room} />
        <div className="mt-3"><Housemates room={room} /></div>
      </div>
      <button type="button" onClick={onOpen} aria-label={`See details for ${room.title}`} className="absolute inset-0 rounded-card" />
      <CornerActions room={room} saved={saved} onSave={onSave} small />
    </article>
  );
}

export function RoomDetails({ room }: { room: Room }) {
  const { shared, different } = compare(room.lifestyle);
  return (
    <div className="space-y-6">
      <Price room={room} />
      <ul className="grid gap-2">
        <Fact icon={<MapPin size={18} />}>{room.area}</Fact>
        <Fact icon={<TrainFront size={18} />}>{room.transit}</Fact>
        <Fact icon={<CalendarDays size={18} />}>Move in {room.moveIn}</Fact>
        <Fact icon={<FileText size={18} />}>{room.lease} lease</Fact>
      </ul>
      <section>
        <h3 className="mb-2 text-lead font-semibold">What you get</h3>
        <ul className="flex flex-wrap gap-2">{room.features.map((f) => <li key={f} className="rounded-full bg-surface-soft px-4 py-2 text-small font-medium">{f}</li>)}</ul>
      </section>
      {room.household.length > 0 && (
        <section>
          <h3 className="mb-2 text-lead font-semibold">Who lives here</h3>
          <Housemates room={room} />
          {shared.length > 0 && <><h4 className="mt-4 mb-2 font-semibold">Where you match</h4><LifestyleChips ids={shared} shared size="sm" /></>}
          {different.length > 0 && <><h4 className="mt-4 mb-2 font-semibold">Also in this home</h4><LifestyleChips ids={different} size="sm" tilted={false} /></>}
        </section>
      )}
      <HabitList people={housemates(room).map((h) => h.habits)} />
      <p className="text-small text-ink-soft">The exact address stays private until the owner shares it.</p>
    </div>
  );
}
