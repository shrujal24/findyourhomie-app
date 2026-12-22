import { Bookmark, CalendarDays, FileText, MapPin, TrainFront } from "lucide-react";
import { Avatar } from "@/components/brand/homie-art";
import { RoomArt } from "@/components/brand/room-art";
import { LifestyleChips } from "@/components/ui/chips";
import { cn } from "@/lib/cn";
import { compare, money } from "@/lib/filters";
import type { Room } from "@/lib/types";
import { Fact } from "./fact";
import { MatchBadge } from "./match-badge";

type SaveProps = { saved: boolean; onSave: () => void };

function SaveButton({ room, saved, onSave }: SaveProps & { room: Room }) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${room.title}`}
      onClick={onSave}
      className="absolute top-3 left-3 z-10 grid size-11 place-items-center rounded-full bg-surface text-ink shadow-sticker transition active:scale-90"
    >
      <Bookmark size={21} className={cn("transition", saved && "fill-accent text-accent")} aria-hidden="true" />
    </button>
  );
}

function Price({ room }: { room: Room }) {
  return (
    <p className="font-display text-[26px] leading-tight font-semibold">
      {money(room.price)}
      <span className="font-sans text-base font-normal text-ink-soft"> / month{room.utilities && " with utilities"}</span>
    </p>
  );
}

function Housemates({ room }: { room: Room }) {
  if (room.household.length === 0) return <p className="text-[15px] text-ink-soft">The whole place is yours</p>;
  const names = room.household.map((h) => h.name);
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="flex shrink-0 -space-x-2.5">
        {room.household.map((h) => <Avatar key={h.name} look={h.look} size={34} className="border-2 border-surface" />)}
      </span>
      <span className="truncate text-[15px]">Live with {new Intl.ListFormat("en-CA").format(names)}</span>
    </div>
  );
}

export function RoomSwipeCard({ room, onOpen, saved, onSave }: { room: Room; onOpen?: () => void } & SaveProps) {
  return (
    <article className="relative flex h-full flex-col rounded-card bg-surface p-2.5 shadow-card">
      <div className="relative min-h-0 flex-1">
        <RoomArt look={room.look} tall className="size-full rounded-panel" />
        {room.match !== null && <MatchBadge value={room.match} className="absolute top-3 right-3" />}
        <span className="absolute bottom-3 left-3 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-surface">{room.type}</span>
      </div>
      <div className="shrink-0 px-2.5 pt-3 pb-2">
        <Price room={room} />
        <h2 className="truncate font-sans text-[17px] font-semibold">{room.title}</h2>
        <ul className="mt-1.5 mb-3 flex flex-wrap gap-x-3.5 gap-y-1">
          <Fact icon={<MapPin size={16} />}>{room.area}</Fact>
          <Fact icon={<CalendarDays size={16} />}>{room.moveIn}</Fact>
        </ul>
        <Housemates room={room} />
      </div>
      {onOpen && <button type="button" onClick={onOpen} aria-label={`See details for ${room.title}`} className="absolute inset-0 rounded-card" />}
      <div className="absolute top-2.5 left-2.5"><SaveButton room={room} saved={saved} onSave={onSave} /></div>
    </article>
  );
}

export function RoomCard({ room, onOpen, saved, onSave }: { room: Room; onOpen: () => void } & SaveProps) {
  return (
    <article className="relative flex flex-col rounded-card bg-surface p-2.5 shadow-card transition has-[>button:active]:scale-[0.99]">
      <div className="relative">
        <RoomArt look={room.look} className="aspect-[16/10] w-full rounded-panel" />
        {room.match !== null && <MatchBadge value={room.match} size="sm" className="absolute top-3 right-3" />}
        <span className="absolute bottom-3 left-3 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-surface">{room.type}</span>
      </div>
      <div className="px-2.5 pt-3 pb-2">
        <Price room={room} />
        <h2 className="truncate font-sans text-[17px] font-semibold">{room.title}</h2>
        <ul className="mt-1.5 mb-3 flex flex-wrap gap-x-3.5 gap-y-1">
          <Fact icon={<MapPin size={16} />}>{room.area}</Fact>
          <Fact icon={<CalendarDays size={16} />}>{room.moveIn}</Fact>
        </ul>
        <Housemates room={room} />
      </div>
      <button type="button" onClick={onOpen} aria-label={`See details for ${room.title}`} className="absolute inset-0 rounded-card" />
      <div className="absolute top-2.5 left-2.5"><SaveButton room={room} saved={saved} onSave={onSave} /></div>
    </article>
  );
}

export function RoomDetails({ room }: { room: Room }) {
  const { shared, different } = compare(room.lifestyle);
  return (
    <div className="space-y-5">
      <Price room={room} />
      <ul className="grid gap-2">
        <Fact icon={<MapPin size={18} />}>{room.area}</Fact>
        <Fact icon={<TrainFront size={18} />}>{room.transit}</Fact>
        <Fact icon={<CalendarDays size={18} />}>Move in {room.moveIn}</Fact>
        <Fact icon={<FileText size={18} />}>{room.lease} lease</Fact>
      </ul>
      <section>
        <h3 className="mb-2.5 text-lg font-semibold">What you get</h3>
        <ul className="flex flex-wrap gap-2">
          {room.features.map((f) => <li key={f} className="rounded-full bg-surface-soft px-3.5 py-1.5 text-[15px] font-medium">{f}</li>)}
        </ul>
      </section>
      {room.household.length > 0 && (
        <section>
          <h3 className="mb-2.5 text-lg font-semibold">Who lives here</h3>
          <Housemates room={room} />
          <div className="mt-3 space-y-2">
            {shared.length > 0 && <LifestyleChips ids={shared} size="sm" />}
            {different.length > 0 && <LifestyleChips ids={different} size="sm" tilted={false} />}
          </div>
        </section>
      )}
      <p className="text-sm text-ink-soft">The exact address stays private until the owner shares it.</p>
    </div>
  );
}
