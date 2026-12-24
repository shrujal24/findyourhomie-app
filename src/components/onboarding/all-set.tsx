import { MapPin } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonClass } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import partyHats from "../../../designs/04-onboarding/assets/quiz/party-hats.png";
import { Homie } from "./homie";
import css from "./onboarding.module.css";
import { Progress } from "./step";

/** Only what someone has really told us. Anything missing is left out. */
export type ProfilePreview = { title?: string; photo?: string | null; place?: string; money?: string; traits: string[] };

// Where each piece of confetti lands around the photo, from the mockup: x, y, turn, colour. No turn means a dot.
const PIECES: [number, number, number | null, string][] = [
  [0, -96, null, "bg-primary"], [-56, -79, 25, "bg-mint"], [55, -79, -18, "bg-accent"], [-79, -68, null, "bg-accent"], [79, -68, null, "bg-mint"],
  [-134, -32, 72, "bg-primary"], [133, -32, -62, "bg-primary"], [-112, 0, null, "bg-mint"], [113, 0, null, "bg-primary"],
  [-134, 37, -66, "bg-accent"], [133, 37, 66, "bg-accent"], [-79, 67, null, "bg-primary"], [79, 67, null, "bg-mint"],
  [-55, 83, -22, "bg-mint"], [55, 83, 25, "bg-primary"], [0, 95, null, "bg-accent"],
];

/** The end of onboarding: your profile as homies will see it, with one small burst of confetti. */
export function AllSet({ profile, home, edit }: { profile: ProfilePreview; home: string; edit: string }) {
  const { title, photo, place, money, traits } = profile;
  const bare = !title && !place && !money && !traits.length;
  return (
    <main className={cn("mx-auto flex w-full max-w-[30rem] flex-col px-(--gutter) text-center", css.step)}>
      <div className="flex h-11 items-center"><Progress value={100} /></div>
      <div className={css.question}>
        <h1 className="animate-lift text-[clamp(1.875rem,10.1vw,2.5rem)] leading-[1.08] font-bold tracking-tight">You&apos;re all set<span className="text-accent-text">.</span></h1>
        <p className="mt-3 text-lead">{bare ? "Tell us more any time, so homies can get to know you." : "Here's how homies will see you."}</p>
      </div>
      <section aria-label="Your profile" className="flex flex-col items-center">
        <div className="relative isolate mt-6 mb-8">
          <div aria-hidden="true" className={css.confetti}>
            {PIECES.map(([x, y, turn, color], i) => <i key={i} data-dot={turn === null || undefined} className={color} style={{ "--x": `${x}px`, "--y": `${y}px`, "--turn": `${turn ?? 0}deg`, "--wait": `${(i % 4) * 30}ms` } as CSSProperties} />)}
          </div>
          <Photo alwaysFill photo={photo ? { src: photo, direct: true } : undefined} alt="Your main photo" sizes="152px" className="size-38 animate-lift rounded-full" fallback={<Nobody />} />
        </div>
        {title && <h2 className="max-w-full truncate text-heading font-semibold">{title}</h2>}
        {place && <p className="mt-2 flex max-w-full items-center gap-2 text-lead"><MapPin size={19} className="shrink-0 text-primary" aria-hidden="true" /><span className="truncate">{place}</span></p>}
        {money && <p className="mt-1 text-lead">{money}</p>}
        {traits.length > 0 && <ul className="mt-6 flex flex-wrap justify-center gap-2">{traits.map((trait) => <li key={trait} className="rounded-full bg-sage px-4 py-2 text-small font-bold">{trait}</li>)}</ul>}
      </section>
      <div className={css.perch}><Homie beside={partyHats} /></div>
      <Link href={home} className={buttonClass({ size: "lg", full: true })}>Start exploring</Link>
      <Link href={edit} className="mx-auto mt-2 inline-flex min-h-11 items-center rounded-full px-4 font-display font-semibold text-primary">Edit my profile</Link>
    </main>
  );
}

/** A plain outline of a person, for someone without a photo. */
function Nobody() {
  return <svg viewBox="0 0 152 152" aria-hidden="true" className="size-full bg-mint/60 text-surface"><g fill="currentColor"><circle cx="76" cy="58" r="32" /><ellipse cx="76" cy="146" rx="57" ry="44" /></g></svg>;
}
