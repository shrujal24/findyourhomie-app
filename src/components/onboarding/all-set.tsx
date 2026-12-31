import { MapPin } from "lucide-react";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { Nobody } from "@/components/ui/nobody";
import { Photo } from "@/components/ui/photo";
import { HomiePulse } from "@/components/launch/homie-pulse";
import { cn } from "@/lib/cn";
import partyHats from "../../../designs/05-forest/assets/clay/party-hats.png";
import { Confetti } from "./confetti";
import { Homie } from "./homie";
import css from "./onboarding.module.css";
import { Progress } from "./step";

/** Only what someone has really told us. Anything missing is left out. */
export type ProfilePreview = { title?: string; photo?: string | null; place?: string; money?: string; traits: string[] };

/** The end of onboarding: your profile as homies will see it, with one small burst of confetti. */
export function AllSet({ profile, home, label = "Start exploring", edit }: { profile: ProfilePreview; home: string; label?: string; edit: { href: string; label: string } }) {
  const { title, photo, place, money, traits } = profile;
  const bare = !title && !place && !money && !traits.length;
  return (
    <main className={cn("mx-auto flex w-full max-w-[30rem] flex-col px-(--gutter) text-center", css.step)}>
      <div className="flex h-11 items-center"><Progress value={100} /></div>
      <div className={css.question}>
        <h1 className="animate-lift text-[clamp(1.875rem,10.1vw,2.5rem)] leading-[1.08] font-bold tracking-tight">You&apos;re all set<span className="text-accent">.</span></h1>
        <p className="mt-3 text-lead">{bare ? "Tell us more any time, so homies can get to know you." : "Here's how homies will see you."}</p>
      </div>
      <section aria-label="Your profile" className="flex flex-col items-center">
        <div className="relative isolate mt-6 mb-8">
          <Confetti />
          <Photo alwaysFill photo={photo ? { src: photo, direct: true } : undefined} alt="Your main photo" sizes="152px" className="size-38 animate-lift rounded-full" fallback={<Nobody name={title} />} />
          <span className="absolute -right-1 -bottom-1 rounded-full bg-surface p-1 shadow-sticker"><HomiePulse size={40} tone="light" quick /></span>
        </div>
        {title && <h2 className="max-w-full truncate text-heading font-semibold">{title}</h2>}
        {place && <p className="mt-2 flex max-w-full items-center gap-2 text-lead"><MapPin size={19} className="shrink-0 text-primary" aria-hidden="true" /><span className="truncate">{place}</span></p>}
        {money && <p className="mt-1 text-lead">{money}</p>}
        {traits.length > 0 && <ul className="mt-6 flex flex-wrap justify-center gap-2">{traits.map((trait) => <li key={trait} className="rounded-full bg-surface-soft px-4 py-2 text-small font-bold">{trait}</li>)}</ul>}
      </section>
      <div className={css.perch}><Homie beside={partyHats} /></div>
      <Link href={home} className={buttonClass({ size: "lg", full: true })}>{label}</Link>
      <Link href={edit.href} className="mx-auto mt-2 inline-flex min-h-11 items-center rounded-full px-4 font-display font-semibold text-primary">{edit.label}</Link>
    </main>
  );
}
