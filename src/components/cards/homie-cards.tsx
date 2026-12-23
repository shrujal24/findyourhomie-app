import { BadgeCheck, CalendarDays, MapPin, Wallet } from "lucide-react";
import type { CSSProperties } from "react";
import { HomieArt } from "@/components/brand/homie-art";
import { Avatar } from "@/components/ui/avatar";
import { LifestyleChips } from "@/components/ui/chips";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { compare, money } from "@/lib/filters";
import { cardHue } from "@/lib/photo-hue";
import type { Homie } from "@/lib/types";
import { Fact } from "./fact";
import { HabitList } from "./habit-list";
import { MatchBadge } from "./match-badge";

/** The blue tick. Blue is used for this and nothing else. */
export function Verified({ decorative = false }: { decorative?: boolean }) {
  const label = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "Verified" };
  return <BadgeCheck size={23} className="shrink-0 fill-verified text-surface" {...label} />;
}

// The card is a "size container": the @container rules below react to the height of the
// card itself, so it adapts to Safari's toolbars and not just to the phone model.
export function HomieSwipeCard({ homie, onOpen }: { homie: Homie; onOpen?: () => void }) {
  const { shared } = compare(homie.lifestyle);
  const hue = cardHue(homie);
  return (
    <article style={hue === null ? undefined : ({ "--hue": hue } as CSSProperties)} className={cn("relative h-full rounded-card shadow-card [container-type:size]", hue === null ? "bg-surface" : "photo-tint")}>
      <div className="flex h-full flex-col p-2">
        <div className="relative h-[41%] shrink-0 [@container(min-height:560px)]:h-1/2 [@container(min-height:700px)]:h-[58%] [@container(max-height:380px)]:h-[34%]">
          <Photo photo={homie.photo} alt={`${homie.name}'s photo`} sizes="400px" priority className="size-full rounded-panel" fallback={<HomieArt look={homie.look} crop="card" className="size-full" />} />
          <MatchBadge value={homie.match} className="absolute top-2.5 right-2.5" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-2 overflow-hidden px-2 pt-3 pb-2 [@container(max-height:470px)]:gap-1 [@container(max-height:470px)]:pt-2">
          <div>
            <h2 className="flex items-center gap-2 text-heading leading-tight font-semibold">
              <span className="truncate">{homie.name}, {homie.age}</span> {homie.verified && <Verified />}
            </h2>
            <p className="truncate text-small [@container(max-height:430px)]:hidden">{homie.role}</p>
            <HomieFacts homie={homie} />
          </div>
          <p className="shrink-0 truncate rounded-control bg-surface/70 px-3 py-2 text-small [@container(max-height:430px)]:py-1">{homie.headline}</p>
          <div>
            <h3 className="mb-2 text-small font-semibold [@container(max-height:380px)]:hidden">Where you match</h3>
            <LifestyleChips ids={shared} shared size="sm" max={4} className="gap-2 [@container(max-height:520px)]:*:nth-3:nth-last-2:hidden" />
          </div>
        </div>
      </div>
      {onOpen && <button type="button" onClick={onOpen} aria-label={`See ${homie.name}'s profile`} className="absolute inset-0 rounded-card" />}
    </article>
  );
}

function HomieFacts({ homie }: { homie: Homie }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 [@container(max-width:300px)]:*:last:hidden [@container(max-height:380px)]:*:last:hidden">
      <Fact icon={<MapPin size={16} />}>{homie.area}</Fact>
      <Fact icon={<Wallet size={16} />}>{money(homie.budget[0])} to {money(homie.budget[1])}</Fact>
      <Fact icon={<CalendarDays size={16} />}>{homie.moveIn}</Fact>
    </ul>
  );
}

export function HomieRow({ homie, onOpen }: { homie: Homie; onOpen: () => void }) {
  return (
    <article className="relative flex items-center gap-4 rounded-card bg-surface p-4 shadow-card transition active:scale-[0.99] max-xs:gap-2 max-xs:p-3">
      <Avatar person={homie} size={58} />
      <div className="min-w-0 flex-1">
        <h2 className="flex items-center gap-1 text-lead leading-tight font-semibold"><span className="truncate">{homie.name}, {homie.age}</span> {homie.verified && <Verified />}</h2>
        <p className="mt-1 truncate text-small text-ink-soft">{homie.area}</p>
        <p className="truncate text-small">{money(homie.budget[0])} to {money(homie.budget[1])}</p>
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
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar person={homie} size={64} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{homie.role}</p>
          <HomieFacts homie={homie} />
        </div>
      </div>
      <p className="rounded-panel bg-surface-warm p-4 text-body leading-relaxed">{homie.bio}</p>
      <section>
        <h3 className="mb-2 text-lead font-semibold">Where you match</h3>
        <LifestyleChips ids={shared} shared size="sm" />
      </section>
      {different.length > 0 && (
        <section>
          <h3 className="mb-2 text-lead font-semibold">Also about {homie.name}</h3>
          <LifestyleChips ids={different} size="sm" tilted={false} />
        </section>
      )}
      <HabitList people={[homie.habits]} />
    </div>
  );
}
