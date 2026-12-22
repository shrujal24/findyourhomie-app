import { BadgeCheck, CalendarDays, MapPin, Wallet } from "lucide-react";
import { HomieArt } from "@/components/brand/homie-art";
import { Avatar } from "@/components/ui/avatar";
import { LifestyleChips } from "@/components/ui/chips";
import { Photo } from "@/components/ui/photo";
import { compare, money } from "@/lib/filters";
import type { Homie } from "@/lib/types";
import { Fact } from "./fact";
import { MatchBadge } from "./match-badge";

export function Verified() {
  return <BadgeCheck size={21} className="shrink-0 text-primary" role="img" aria-label="Verified" />;
}

// The card is a "size container": the @container rules below react to the height of the
// card itself, so it adapts to Safari's toolbars and not just to the phone model.
export function HomieSwipeCard({ homie, onOpen }: { homie: Homie; onOpen?: () => void }) {
  const { shared } = compare(homie.lifestyle);
  return (
    <article className="relative h-full rounded-card bg-surface shadow-card [container-type:size]">
      <div className="flex h-full flex-col p-2.5">
        <div className="relative h-[41%] shrink-0 [@container(max-height:380px)]:h-[34%]">
          <Photo photo={homie.photo} alt={`${homie.name}'s photo`} sizes="400px" priority className="size-full rounded-panel" fallback={<HomieArt look={homie.look} crop="card" className="size-full" />} />
          <MatchBadge value={homie.match} className="absolute top-2.5 right-2.5" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 overflow-hidden px-2 pt-3 pb-1.5 [@container(max-height:470px)]:gap-1 [@container(max-height:470px)]:pt-2">
          <div>
            <h2 className="flex items-center gap-1.5 text-[25px] leading-tight font-semibold">
              <span className="truncate">{homie.name}, {homie.age}</span> {homie.verified && <Verified />}
            </h2>
            <p className="truncate text-[15px] text-ink-soft [@container(max-height:430px)]:hidden">{homie.role}</p>
            <HomieFacts homie={homie} />
          </div>
          <p className="shrink-0 truncate rounded-control bg-surface-warm px-3 py-2 text-[15px] [@container(max-height:430px)]:py-1">{homie.headline}</p>
          <div>
            <h3 className="mb-2 text-[15px] font-semibold [@container(max-height:380px)]:hidden">Where you match</h3>
            <LifestyleChips ids={shared} shared size="sm" max={4} className="gap-1.5 [@container(max-height:520px)]:*:nth-3:nth-last-2:hidden" />
          </div>
        </div>
      </div>
      {onOpen && <button type="button" onClick={onOpen} aria-label={`See ${homie.name}'s profile`} className="absolute inset-0 rounded-card" />}
    </article>
  );
}

function HomieFacts({ homie }: { homie: Homie }) {
  return (
    <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 [@container(max-width:300px)]:*:last:hidden [@container(max-height:380px)]:*:last:hidden">
      <Fact icon={<MapPin size={16} />}>{homie.area}</Fact>
      <Fact icon={<Wallet size={16} />}>{money(homie.budget[0])} to {money(homie.budget[1])}</Fact>
      <Fact icon={<CalendarDays size={16} />}>{homie.moveIn}</Fact>
    </ul>
  );
}

export function HomieRow({ homie, onOpen }: { homie: Homie; onOpen: () => void }) {
  return (
    <article className="relative flex items-center gap-3.5 rounded-card bg-surface p-3.5 shadow-card transition active:scale-[0.99] max-[359px]:gap-2.5 max-[359px]:p-3">
      <Avatar person={homie} size={58} />
      <div className="min-w-0 flex-1">
        <h2 className="flex items-center gap-1 text-lg leading-tight font-semibold"><span className="truncate">{homie.name}, {homie.age}</span> {homie.verified && <Verified />}</h2>
        <p className="mt-0.5 truncate text-[15px] text-ink-soft">{homie.area}</p>
        <p className="truncate text-[15px]">{money(homie.budget[0])} to {money(homie.budget[1])}</p>
      </div>
      <MatchBadge value={homie.match} size="sm" />
      <button type="button" onClick={onOpen} aria-label={`See ${homie.name}'s profile`} className="absolute inset-0 rounded-card" />
    </article>
  );
}

/** Profile summary, used in the phone sheet and the desktop side panel. */
export function HomieDetails({ homie }: { homie: Homie }) {
  const { shared, different } = compare(homie.lifestyle);
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3.5">
        <Avatar person={homie} size={64} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{homie.role}</p>
          <HomieFacts homie={homie} />
        </div>
      </div>
      <p className="rounded-panel bg-surface-warm p-4 text-[17px] leading-relaxed">{homie.bio}</p>
      <section>
        <h3 className="mb-2.5 text-lg font-semibold">Where you match</h3>
        <LifestyleChips ids={shared} shared size="sm" />
      </section>
      {different.length > 0 && (
        <section>
          <h3 className="mb-2.5 text-lg font-semibold">Also about {homie.name}</h3>
          <LifestyleChips ids={different} size="sm" tilted={false} />
        </section>
      )}
    </div>
  );
}
