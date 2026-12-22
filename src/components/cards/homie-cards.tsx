import { BadgeCheck, CalendarDays, MapPin, Wallet } from "lucide-react";
import { Avatar, HomieArt } from "@/components/brand/homie-art";
import { LifestyleChips } from "@/components/ui/chips";
import { compare, money } from "@/lib/filters";
import type { Homie } from "@/lib/types";
import { Fact } from "./fact";
import { MatchBadge } from "./match-badge";

function Verified() {
  return <BadgeCheck size={22} className="shrink-0 text-primary" role="img" aria-label="Verified" />;
}

export function HomieSwipeCard({ homie, onOpen }: { homie: Homie; onOpen?: () => void }) {
  const { shared } = compare(homie.lifestyle);
  return (
    <article className="relative flex h-full flex-col rounded-card bg-surface p-2.5 shadow-card">
      <div className="relative min-h-0 flex-1">
        <HomieArt look={homie.look} className="size-full rounded-panel" />
        <MatchBadge value={homie.match} className="absolute top-3 right-3" />
      </div>
      <div className="shrink-0 px-2.5 pt-3 pb-2">
        <h2 className="flex items-center gap-1.5 text-[26px] leading-tight font-semibold">
          {homie.name}, {homie.age} {homie.verified && <Verified />}
        </h2>
        <p className="truncate text-ink-soft">{homie.role}</p>
        <HomieFacts homie={homie} />
        <LifestyleChips ids={shared.slice(0, 3)} shared size="sm" className="mt-3 [@media(max-height:740px)]:*:nth-3:hidden max-[359px]:*:nth-2:hidden" />
      </div>
      {onOpen && <button type="button" onClick={onOpen} aria-label={`See ${homie.name}'s profile`} className="absolute inset-0 rounded-card" />}
    </article>
  );
}

function HomieFacts({ homie }: { homie: Homie }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1">
      <Fact icon={<MapPin size={16} />}>{homie.area}</Fact>
      <Fact icon={<Wallet size={16} />}>{money(homie.budget[0])} to {money(homie.budget[1])}</Fact>
      <Fact icon={<CalendarDays size={16} />}>{homie.moveIn}</Fact>
    </ul>
  );
}

export function HomieRow({ homie, onOpen }: { homie: Homie; onOpen: () => void }) {
  return (
    <article className="relative flex items-center gap-3.5 rounded-card bg-surface p-3.5 shadow-card max-[359px]:gap-2.5 max-[359px]:p-3 transition active:scale-[0.99]">
      <Avatar look={homie.look} size={58} />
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
        <Avatar look={homie.look} size={64} />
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
