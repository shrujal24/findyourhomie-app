import { UserRound } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/feedback";
import { Photo } from "@/components/ui/photo";
import { HABITS } from "@/lib/habits";
import { FOOD_NAMES, OCCUPATION_NAMES } from "@/lib/onboarding/names";
import { hasRoom, isLooking } from "@/lib/onboarding/steps";
import { areaOf } from "@/lib/places";
import { ageOn, type Answers } from "@/lib/onboarding/questions";
import { money } from "@/lib/filters";
import { ME } from "@/lib/mock-data";

const card = "rounded-card bg-surface p-4 shadow-card lg:col-span-2";

/** What each part of a profile is worth, and where to add it. `for` leaves out what doesn't apply. */
const PARTS: { for?: (a: Answers) => boolean; done: (a: Answers) => boolean; add: string; href: string }[] = [
  { done: (a) => a.intents !== null, add: "Tell us what brings you here", href: "/onboarding" },
  { done: (a) => Boolean(a.name && a.born && a.gender), add: "Add your basics", href: "/onboarding/about" },
  { done: (a) => a.occupation !== null, add: "Add what you do", href: "/onboarding/work" },
  { for: (a) => isLooking(a.intents), done: (a) => a.areas !== null, add: "Add where you want to live", href: "/onboarding/where" },
  { for: (a) => isLooking(a.intents), done: (a) => a.budget !== null, add: "Add your budget", href: "/onboarding/budget" },
  { done: (a) => a.food !== null, add: "Add what you eat", href: "/onboarding/food" },
  { done: (a) => a.languages !== null, add: "Add your languages", href: "/onboarding/languages" },
  ...HABITS.map(({ id, label }) => ({ done: (a: Answers) => a[id] !== null, add: `Add ${label.toLowerCase()}`, href: `/onboarding/${id === "work" ? "work-from" : id}` })),
  { for: (a) => isLooking(a.intents), done: (a) => a.moving !== null, add: "Add your move-in date", href: "/onboarding/when" },
  { for: (a) => isLooking(a.intents), done: (a) => a.dealBreakers !== null, add: "Add your deal-breakers", href: "/onboarding/deal-breakers" },
  { done: (a) => a.photos.length > 0, add: "Add a photo", href: "/onboarding/photo" },
  { done: (a) => a.prompts !== null, add: "Add a little about you", href: "/onboarding/about-me" },
];

/** The signed-in person, from their own answers. Nothing here is made up: what they haven't said is left out. */
export function ProfileCard({ answers }: { answers: Answers }) {
  const { name, born, occupation, workplace, food, photos: [photo] } = answers;
  const work = [occupation && OCCUPATION_NAMES[occupation], workplace].filter(Boolean).join(", ");
  const eats = food?.map((id) => FOOD_NAMES[id]).join(", ");
  const { intents, areas, budget, roomCity, rent } = answers;
  const looking = isLooking(intents) && [areas?.map((id) => areaOf(id)?.name).join(", "), budget && `${money(budget[0])} to ${money(budget[1])}`].filter(Boolean).join(", ");
  const room = hasRoom(intents) && roomCity && `Room in ${areaOf(roomCity)?.name}${rent ? `, ${money(rent)}` : ""}`;
  const parts = PARTS.filter((part) => part.for?.(answers) ?? true);
  const missing = parts.filter((part) => !part.done(answers));
  const strength = Math.round(((parts.length - missing.length) / parts.length) * 100);
  return (
    <section aria-label="Profile preview" className={card}>
      <Person
        picture={<Photo alwaysFill photo={photo ? { src: photo, direct: true } : undefined} alt="" sizes="72px" className="size-18 shrink-0 rounded-full" fallback={<span className="grid size-full place-items-center bg-sage text-primary"><UserRound size={34} strokeWidth={1.75} aria-hidden="true" /></span>} />}
        title={name ? `${name}${born ? `, ${ageOn(born)}` : ""}` : "Your profile"}
        // Two lines at most, so the card keeps the height of its placeholder.
        lines={[work, looking || room || eats].filter((line): line is string => Boolean(line))}
      />
      <Strength value={strength}>
        {missing[0] ? <Link href={`${missing[0].href}?from=me`} className="inline-flex min-h-11 items-center font-semibold text-primary">{missing[0].add}</Link> : <p className="flex min-h-11 items-center text-small text-ink-soft">Your profile is complete.</p>}
      </Strength>
    </section>
  );
}

/** For visitors looking around without an account. */
export function SampleCard() {
  return (
    <section aria-label="Sample profile" className={card}>
      <Person picture={<Avatar person={ME} size={72} />} title={`${ME.name}, ${ME.age}`} lines={[ME.role, `${ME.area}, ${money(ME.budget[0])} to ${money(ME.budget[1])}`]} tag="Sample" />
      <Strength value={80}><p className="flex min-h-11 items-center text-small text-ink-soft">Log in to see your own profile here.</p></Strength>
    </section>
  );
}

/** Their answers couldn't be read. Showing the sample person here would look like someone else's account. */
export function ProfileTrouble({ retry }: { retry: ReactNode }) {
  return (
    <section aria-label="Profile preview" className={card}>
      <h2 className="text-lead font-semibold">We couldn&apos;t load your profile</h2>
      <p className="mt-1 mb-4 text-ink-soft">It&apos;s safe. Check your connection and try again.</p>
      {retry}
    </section>
  );
}

export function ProfileSkeleton() {
  return (
    <div role="status" aria-label="Loading your profile" className={card}>
      <div className="flex items-center gap-4"><Skeleton className="size-18 shrink-0 rounded-full" /><div className="flex-1 space-y-1"><Skeleton className="h-7 w-32" /><Skeleton className="h-4 w-48" /><Skeleton className="h-4 w-40" /></div></div>
      <Skeleton className="mt-4 h-6 w-32" /><Skeleton className="mt-2 h-2.5 rounded-full" /><Skeleton className="my-3 h-5 w-40" />
    </div>
  );
}

function Person({ picture, title, lines, tag }: { picture: ReactNode; title: string; lines: string[]; tag?: string }) {
  return (
    <div className="flex items-center gap-4">
      {picture}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-3">
          <h2 className="truncate text-heading leading-tight font-semibold">{title}</h2>
          {tag && <span className="shrink-0 rounded-full bg-surface-soft px-3 py-1 text-caption font-semibold">{tag}</span>}
        </div>
        {lines.map((line) => <p key={line} className="truncate text-small text-ink-soft">{line}</p>)}
      </div>
    </div>
  );
}

function Strength({ value, children }: { value: number; children: ReactNode }) {
  return (
    <>
      <div className="mt-4 flex items-baseline justify-between gap-2">
        <h3 className="font-semibold">Profile strength</h3>
        <span className="font-display font-semibold">{value}%</span>
      </div>
      <div role="meter" aria-label="Profile strength" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2.5 rounded-full bg-surface-soft">
        <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
      </div>
      {children}
    </>
  );
}
