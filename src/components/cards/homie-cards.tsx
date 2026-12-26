import { BadgeCheck, CalendarDays, MapPin, Wallet } from "lucide-react";
import { HomieArt } from "@/components/brand/homie-art";
import { LifestyleChips } from "@/components/ui/chips";
import { Nobody } from "@/components/ui/nobody";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { compare, money, nameAge } from "@/lib/filters";
import type { LifestyleId } from "@/lib/lifestyle";
import type { Homie } from "@/lib/types";
import { Fact } from "./fact";
import { MatchBadge } from "./match-badge";

/** The blue tick. Blue is used for this and nothing else. */
export function Verified({ decorative = false }: { decorative?: boolean }) {
  const label = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "Verified" };
  return <BadgeCheck size={23} className="shrink-0 fill-verified text-surface" {...label} />;
}

/** Marks made-up people, so nobody mistakes them for real ones. */
export function SampleTag({ className }: { className?: string }) {
  return <span className={cn("shrink-0 rounded-full bg-surface px-3 py-1 text-caption font-semibold text-ink shadow-sticker", className)}>Sample</span>;
}

/** `mine` is my own lifestyle, to show what we share. Leave it out for sample people. */
type Shown = { homie: Homie; mine?: LifestyleId[] };

// The card is a "size container": the @container rules below react to the height of the
// card itself, so it adapts to Safari's toolbars and not just to the phone model.
// `beside`: on computers a panel next to it says the rest, so the headline goes.
export function HomieSwipeCard({ homie, mine, onOpen, beside }: Shown & { onOpen?: () => void; beside?: boolean }) {
  const { shared } = compare(homie.lifestyle, mine);
  return (
    <article className="relative h-full rounded-card bg-surface shadow-card [container-type:size]">
      <div className="flex h-full flex-col p-2">
        {/* The photo takes whatever space the words don't need. */}
        <div className="relative min-h-[34%] flex-1">
          <Photo photo={homie.photo} alt={`${homie.name}'s photo`} sizes="400px" priority className="size-full rounded-panel" fallback={homie.look ? <HomieArt look={homie.look} crop="card" className="size-full" /> : <Nobody />} />
          {homie.sample && <SampleTag className="absolute top-2.5 left-2.5" />}
          {homie.match !== null && <MatchBadge value={homie.match} className="absolute top-2.5 right-2.5" />}
        </div>
        <div className="flex min-h-0 flex-col gap-4 overflow-hidden px-2 pt-3 pb-2 [@container(max-height:470px)]:gap-2 [@container(max-height:470px)]:pt-2 [@container(max-height:330px)]:gap-1">
          <div>
            <h2 className="flex items-center gap-2 text-heading leading-tight font-semibold">
              <span className="truncate">{nameAge(homie)}</span> {homie.verified && <Verified />}
            </h2>
            {homie.role && <p className="truncate text-small [@container(max-height:430px)]:hidden">{homie.role}</p>}
            <HomieFacts homie={homie} />
          </div>
          {homie.headline && <p className={cn("shrink-0 truncate rounded-control bg-surface-warm px-3 py-2 text-small [@container(max-height:430px)]:py-1", beside && "lg:hidden")}>{homie.headline}</p>}
          {homie.lifestyle.length === 0 ? <p className="text-small text-ink-soft">Hasn&apos;t shared how they live yet.</p> : <div>
            <h3 className="mb-2 text-small font-semibold [@container(max-height:380px)]:hidden">{shared.length ? "Where you match" : `About ${homie.name}`}</h3>
            <LifestyleChips ids={shared.length ? shared : homie.lifestyle} shared={shared.length > 0} size="sm" max={4} className="gap-2 [@container(max-height:520px)]:*:nth-3:nth-last-2:hidden" />
          </div>}
        </div>
      </div>
      {onOpen && <button type="button" onClick={onOpen} aria-label={`See ${homie.name}'s profile`} className="absolute inset-0 rounded-card" />}
    </article>
  );
}

function HomieFacts({ homie }: { homie: Homie }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 [@container(max-width:300px)]:*:nth-3:hidden [@container(max-height:380px)]:*:nth-3:hidden">
      <Fact icon={<MapPin size={16} />}>{homie.area}</Fact>
      {homie.budget && <Fact icon={<Wallet size={16} />}>{money(homie.budget[0])} to {money(homie.budget[1])}</Fact>}
      {homie.moveIn && <Fact icon={<CalendarDays size={16} />}>{homie.moveIn}</Fact>}
    </ul>
  );
}
