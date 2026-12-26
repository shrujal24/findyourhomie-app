import { BadgeCheck, CalendarDays, Check, MapPin, Wallet } from "lucide-react";
import { cn } from "@/lib/cn";
import { compare, money, nameAge } from "@/lib/filters";
import { LIFESTYLE, onHomieCard, toChips, type LifestyleId } from "@/lib/lifestyle";
import type { Homie } from "@/lib/types";
import { Fact } from "./fact";
import { MatchBadge } from "./match-badge";
import { OnPhoto } from "./on-photo";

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

// The photo is the whole card, and the words sit on it. The card is a "size container": the @container rules below
// react to its own height, so on short phones it drops lines until the face is clear of the words.
export function HomieSwipeCard({ homie, mine, onOpen }: Shown & { onOpen?: () => void }) {
  const { shared } = compare(homie.lifestyle, mine), all = shared.length ? shared : homie.lifestyle, chips = onHomieCard(all);
  const more = toChips(all.filter((id) => !chips.includes(id))).length;
  return (
    <article className="relative h-full overflow-hidden rounded-card bg-line shadow-card [container-type:size]">
      <OnPhoto homie={homie} sizes="460px" priority className="px-4 pb-4 [--fade:128px] [@container(max-height:430px)]:pb-3 [@container(max-height:430px)]:[--fade:80px]">
        <h2 className="flex items-center gap-2 text-display leading-tight font-bold [@container(max-height:430px)]:text-heading">
          <span className="truncate">{nameAge(homie)}</span> {homie.verified && <Verified />}
        </h2>
        {homie.role && <p className="truncate text-small font-medium [@container(max-height:470px)]:hidden">{homie.role}</p>}
        {homie.headline && <p className="mt-1 line-clamp-2 [@container(max-height:430px)]:line-clamp-1 [@container(max-height:430px)]:text-small [@container(max-height:300px)]:hidden">{homie.headline}</p>}
        <HomieFacts homie={homie} />
        {chips.length === 0 ? <p className="mt-3 text-small">Hasn&apos;t shared how they live yet.</p> : <>
          <h3 className="sr-only">{shared.length ? "Where you match" : `About ${homie.name}`}</h3>
          <ul className="mt-3 flex gap-2 [@container(max-height:340px)]:hidden">
            {chips.map((id) => (
              <li key={id} className="flex h-7 min-w-0 items-center gap-1 rounded-full border border-surface/40 bg-surface/10 px-2 font-display text-caption font-semibold whitespace-nowrap">
                {shared.length > 0 && <Check size={14} strokeWidth={3} className="shrink-0" aria-hidden="true" />}<span className="truncate">{LIFESTYLE[id].label}</span>
              </li>
            ))}
            {more > 0 && <li className="flex h-7 shrink-0 items-center rounded-full border border-surface/40 bg-surface/10 px-2 font-display text-caption font-semibold"><span aria-hidden="true">+{more}</span><span className="sr-only">and {more} more</span></li>}
          </ul>
        </>}
      </OnPhoto>
      {homie.sample && <SampleTag className="absolute top-3 left-3" />}
      {homie.match !== null && <MatchBadge value={homie.match} className="absolute top-3 right-3" />}
      {onOpen && <button type="button" onClick={onOpen} aria-label={`See ${homie.name}'s profile`} className="absolute inset-0 rounded-card" />}
    </article>
  );
}

function HomieFacts({ homie }: { homie: Homie }) {
  return (
    <ul className="mt-2 flex gap-x-3 [@container(max-width:300px)]:*:nth-3:hidden [@container(max-height:380px)]:*:nth-3:hidden">
      <Fact onPhoto shrinks icon={<MapPin size={16} />}>{homie.area}</Fact>
      {homie.budget && <Fact onPhoto icon={<Wallet size={16} />}>{money(homie.budget[0])} to {money(homie.budget[1])}</Fact>}
      {homie.moveIn && <Fact onPhoto icon={<CalendarDays size={16} />}>{homie.moveIn}</Fact>}
    </ul>
  );
}
