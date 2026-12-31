import type { ReactNode } from "react";
import { LifestyleChips } from "@/components/ui/chips";
import { Gallery } from "@/components/ui/gallery";
import { compare, housemates } from "@/lib/filters";
import { CARD_CHIPS, leftOut, onHomieCard, type LifestyleId } from "@/lib/lifestyle";
import { isWhole } from "@/lib/rooms";
import type { Homie, Room } from "@/lib/types";
import { HabitList } from "./habit-list";
import { HomieMore } from "./homie-more";
import { RoomFactGrid } from "./room-cards";

/** The panel beside the swipe card on computers. It never repeats what the card already says: tap the card for everything in one place. */
export function Beside({ label, children }: { label: string; children: ReactNode }) {
  return (
    <aside aria-label={label} className="thin-scrollbar hidden w-85 shrink-0 animate-rise self-start overflow-y-auto overscroll-contain rounded-card bg-surface p-6 shadow-card lg:block lg:max-h-full xl:w-auto xl:min-w-0 xl:flex-1 xl:shrink">
      <h2 className="mb-4 text-title font-semibold break-words">{label}</h2>
      <div className="space-y-6">{children}</div>
    </aside>
  );
}

/** Chips there was no space for on the card, then everything we don't share. */
function restOf(lifestyle: LifestyleId[], mine?: LifestyleId[], left = (ids: LifestyleId[]) => leftOut(ids, CARD_CHIPS)) {
  const { shared, different } = compare(lifestyle, mine);
  return shared.length ? { also: left(shared), rest: different } : { also: [], rest: left(lifestyle) };
}

function Chips({ title, ids, shared }: { title: string; ids: LifestyleId[]; shared?: boolean }) {
  if (ids.length === 0) return null;
  return <section><h3 className="mb-2 text-lead font-semibold">{title}</h3><LifestyleChips ids={ids} shared={shared} size="sm" /></section>;
}

export function HomieBeside({ homie, mine }: { homie: Homie; mine?: LifestyleId[] }) {
  const { also, rest } = restOf(homie.lifestyle, mine, (ids) => { const seen = onHomieCard(ids); return ids.filter((id) => !seen.includes(id)); });
  return (
    <Beside label={`More about ${homie.name}`}>
      {homie.bio && homie.bio !== homie.headline && <p className="rounded-panel bg-surface-soft p-4 text-body leading-relaxed">{homie.bio}</p>}
      <Chips title="You also share" ids={also} shared />
      <Chips title="Good to know" ids={rest} />
      <HabitList people={[homie.habits]} chips={homie.lifestyle} />
      {!homie.sample && <HomieMore key={homie.id} homie={homie} onCard={homie.headline} nothing={!homie.bio && also.length + rest.length === 0 && <p className="text-ink-soft">{homie.name} hasn&apos;t added more yet.</p>} />}
    </Beside>
  );
}

export function RoomBeside({ room, mine }: { room: Room; mine?: LifestyleId[] }) {
  const whole = isWhole(room), { also, rest } = restOf(whole ? [] : room.lifestyle, mine);
  // With nobody to match with, the card lists the first few features instead.
  const features = whole || room.lifestyle.length === 0 ? room.features.slice(CARD_CHIPS) : room.features;
  const photos = room.photos?.slice(1) ?? [];
  return (
    <Beside label="More about this room">
      {photos.length > 0 && <Gallery photos={photos} name={room.title} />}
      {room.about && <p className="rounded-panel bg-surface-soft p-4 leading-relaxed break-words whitespace-pre-line">{room.about}</p>}
      <RoomFactGrid room={room} onCard />
      {features.length > 0 && <section>
        <h3 className="mb-2 text-lead font-semibold">What you get</h3>
        <ul className="flex flex-wrap gap-2">{features.map((f) => <li key={f} className="rounded-full bg-surface-soft px-4 py-2 text-small font-medium">{f}</li>)}</ul>
      </section>}
      <Chips title="You also share" ids={also} shared />
      <Chips title="Also in this home" ids={rest} />
      {!whole && <HabitList people={room.home ? [room.home.habits] : housemates(room).map((h) => h.habits)} chips={room.lifestyle} />}
      {room.rules && room.rules.length > 0 && <section><h3 className="mb-2 text-lead font-semibold">House rules</h3><ul className="list-disc space-y-1 pl-6">{room.rules.map((r) => <li key={r}>{r}</li>)}</ul></section>}
      <p className="text-small text-ink-soft">The exact address stays private until the owner shares it.</p>
    </Beside>
  );
}
