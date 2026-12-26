import { Banknote, BedDouble, Bookmark, CalendarDays, FileText, MapPin, TrainFront, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { RoomArt } from "@/components/brand/room-art";
import { Avatar } from "@/components/ui/avatar";
import { LifestyleChips, StickerChip } from "@/components/ui/chips";
import { Gallery } from "@/components/ui/gallery";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { compare, money, housemates, nameAge } from "@/lib/filters";
import type { LifestyleId } from "@/lib/lifestyle";
import { homieById } from "@/lib/mock-data";
import { isWhole } from "@/lib/rooms";
import type { Room } from "@/lib/types";
import { Fact } from "./fact";
import { HabitList } from "./habit-list";
import { SampleTag } from "./homie-cards";
import { MatchBadge } from "./match-badge";

/** `mine` is my own lifestyle, to show what we share. Leave it out for samples. */
type SaveProps = { saved: boolean; onSave: () => void; mine?: LifestyleId[] };

/** Sample rooms are drawn. A real one whose photo is missing gets a plain bed. */
export const NoRoomPhoto = ({ room, tall }: { room: Pick<Room, "look">; tall?: boolean }) => room.look
  ? <RoomArt look={room.look} tall={tall} className="size-full" />
  : <div className="grid size-full place-items-center bg-sage text-primary"><BedDouble size={32} strokeWidth={1.75} aria-hidden="true" /></div>;

/** How many chips a swipe card has space for. */
export const CARD_CHIPS = 4;

/** Bookmark and match badge, side by side in the photo's top right corner. */
function CornerActions({ room, saved, onSave, small = false }: Pick<SaveProps, "saved" | "onSave"> & { room: Room; small?: boolean }) {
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

function RoomPhoto({ room, className, tall, priority, sizes = "(min-width: 768px) 400px, 100vw" }: { room: Room; className?: string; tall?: boolean; priority?: boolean; sizes?: string }) {
  return (
    <div className={cn("relative", className)}>
      <Photo photo={room.photo} alt={`Photo of ${room.title}`} sizes={sizes} priority={priority} className="size-full rounded-panel" fallback={<NoRoomPhoto room={room} tall={tall} />} />
      {room.sample && <SampleTag className="absolute top-2.5 left-2.5" />}
      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink px-3 py-1 text-small font-semibold text-surface">{room.type}</span>
    </div>
  );
}

export function Price({ room }: { room: Room }) {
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

/** More people than this is "or more". */
const PEOPLE_SHOWN = 7;
function Housemates({ room }: { room: Room }) {
  if (isWhole(room)) return <p className="text-small text-ink-soft">The whole place is yours</p>;
  if (room.home) {
    const count = room.home.people, homies = !count ? "" : count === 1 ? "1 homie lives here" : `${count >= PEOPLE_SHOWN ? `${PEOPLE_SHOWN} or more` : count} homies live here`;
    return (
      <div className="flex min-w-0 items-center gap-2">
        {room.owner && <Avatar person={room.owner} size={30} />}
        <span className="truncate text-small">{[room.owner && `Posted by ${room.owner.name}`, homies].filter(Boolean).join(", ")}</span>
      </div>
    );
  }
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
function RoomChips({ room, mine }: { room: Room; mine?: LifestyleId[] }) {
  const list = "gap-2 [@container(max-height:520px)]:*:nth-3:nth-last-2:hidden";
  const { shared } = compare(room.lifestyle, mine);
  if (isWhole(room) || room.lifestyle.length === 0)
    return (
      <div>
        <h3 className="mb-2 text-small font-semibold [@container(max-height:380px)]:hidden">What you get</h3>
        <ul className={cn("flex flex-wrap", list)}>{room.features.slice(0, CARD_CHIPS).map((f) => <li key={f}><StickerChip label={f} size="sm" /></li>)}</ul>
      </div>
    );
  return (
    <div>
      <h3 className="mb-2 text-small font-semibold [@container(max-height:380px)]:hidden">{shared.length ? "Where you match" : "At home"}</h3>
      <LifestyleChips ids={shared.length ? shared : room.lifestyle} shared={shared.length > 0} size="sm" max={CARD_CHIPS} className={list} />
    </div>
  );
}

/** `beside`: wide, with a panel next to it on computers. The photo takes whatever space the words don't need. */
export function RoomSwipeCard({ room, onOpen, saved, onSave, mine, beside }: { room: Room; onOpen?: () => void; beside?: boolean } & SaveProps) {
  return (
    <article className="relative h-full rounded-card bg-surface shadow-card [container-type:size]">
      <div className="flex h-full flex-col p-2">
        <RoomPhoto room={room} tall priority sizes={beside ? "(min-width: 1024px) 60vw, (min-width: 768px) 400px, 100vw" : undefined} className={cn("h-[41%] shrink-0 [@container(min-height:560px)]:h-1/2 [@container(min-height:700px)]:h-[58%] [@container(max-height:380px)]:h-[34%]", beside && "lg:h-auto! lg:min-h-[34%] lg:flex-1")} />
        <div className={cn("flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden px-2 pt-3 pb-2 [@container(max-height:470px)]:gap-1 [@container(max-height:470px)]:pt-2", beside && "lg:flex-none lg:gap-3")}>
          <div>
            <Price room={room} />
            <h2 className="truncate font-sans text-body font-semibold">{room.title}</h2>
            <RoomFacts room={room} />
          </div>
          <div className="shrink-0 [@container(max-height:400px)]:hidden [@container(min-height:520px)]:rounded-control [@container(min-height:520px)]:bg-surface-warm [@container(min-height:520px)]:px-3 [@container(min-height:520px)]:py-2"><Housemates room={room} /></div>
          <RoomChips room={room} mine={mine} />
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

/** Everything about a room, used in sheets. Its own page lays out the same parts. */
export function RoomDetails({ room, mine }: { room: Room; mine?: LifestyleId[] }) {
  return (
    <div className="space-y-6">
      {room.photos && room.photos.length > 0 && <Gallery photos={room.photos} name={room.title} />}
      <div className="flex flex-wrap items-start justify-between gap-2"><Price room={room} />{room.sample && <SampleTag />}</div>
      <RoomFactGrid room={room} />
      <RoomMore room={room} mine={mine} />
    </div>
  );
}

/** `onCard`: the swipe card beside it already gives the area and the date. */
export function RoomFactGrid({ room, onCard = false }: { room: Room; onCard?: boolean }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
      {!onCard && <Detail icon={MapPin} label="Area">{room.area}</Detail>}
      {room.transit && <Detail icon={TrainFront} label="Transit">{room.transit}</Detail>}
      {!onCard && <Detail icon={CalendarDays} label="Move in">{room.moveIn}</Detail>}
      <Detail icon={FileText} label="Stay">{room.lease}</Detail>
      {room.deposit !== undefined && <Detail icon={Banknote} label="Deposit">{room.deposit ? money(room.deposit) : "None"}</Detail>}
    </dl>
  );
}
const Detail = ({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) => (
  <div className="min-w-0">
    <dt className="flex items-center gap-2 text-small text-ink-soft"><Icon size={16} className="shrink-0 text-primary" aria-hidden="true" />{label}</dt>
    <dd className="mt-1 leading-tight font-semibold break-words">{children}</dd>
  </div>
);

/** The words, features, household and rules. */
export function RoomMore({ room, mine }: { room: Room; mine?: LifestyleId[] }) {
  const { shared, different } = compare(room.lifestyle, mine);
  return (
    <div className="space-y-6">
      {room.about && <p className="rounded-panel bg-surface-warm p-4 leading-relaxed break-words whitespace-pre-line">{room.about}</p>}
      {room.features.length > 0 && <section>
        <h3 className="mb-2 text-lead font-semibold">What you get</h3>
        <ul className="flex flex-wrap gap-2">{room.features.map((f) => <li key={f} className="rounded-full bg-surface-soft px-4 py-2 text-small font-medium">{f}</li>)}</ul>
      </section>}
      {!isWhole(room) && (
        <section>
          <h3 className="mb-2 text-lead font-semibold">Who lives here</h3>
          <Housemates room={room} />
          {shared.length > 0 && <><h4 className="mt-4 mb-2 font-semibold">Where you match</h4><LifestyleChips ids={shared} shared size="sm" /></>}
          {different.length > 0 && <><h4 className="mt-4 mb-2 font-semibold">{shared.length ? "Also in this home" : "In this home"}</h4><LifestyleChips ids={different} size="sm" tilted={false} /></>}
        </section>
      )}
      {!isWhole(room) && <HabitList people={room.home ? [room.home.habits] : housemates(room).map((h) => h.habits)} />}
      {room.rules && room.rules.length > 0 && <section><h3 className="mb-2 text-lead font-semibold">House rules</h3><ul className="list-disc space-y-1 pl-6">{room.rules.map((r) => <li key={r}>{r}</li>)}</ul></section>}
      {room.owner && <section className="flex items-center gap-3"><Avatar person={room.owner} size={48} /><div className="min-w-0"><h3 className="text-small font-normal text-ink-soft">Posted by</h3><p className="truncate font-display text-lead font-semibold">{nameAge(room.owner)}</p></div></section>}
      <p className="text-small text-ink-soft">The exact address stays private until the owner shares it.</p>
    </div>
  );
}
