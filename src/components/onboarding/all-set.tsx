import { MapPin, UserRound, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Sky } from "@/components/account/scene";
import { Fact } from "@/components/cards/fact";
import { buttonClass } from "@/components/ui/button";
import { LifestyleChips } from "@/components/ui/chips";
import type { LifestyleId } from "@/lib/lifestyle";
import friends from "../../../designs/01-welcome/assets/characters-welcome.png";
import css from "./onboarding.module.css";

export type ProfilePreview = { name: string; age: number; area: string; budget: string; lifestyle: LifestyleId[] };

const TONES = ["bg-accent", "bg-primary", "bg-mint"];
// Worked out from the position, not at random, so the server and the browser draw the same burst.
const PIECES = Array.from({ length: 26 }, (_, i) => {
  const angle = Math.PI * (1.04 + (0.92 * i) / 25);
  const reach = 120 + ((i * 53) % 90);
  return { "--x": `${Math.round(Math.cos(angle) * reach * 1.1)}px`, "--y": `${Math.round(Math.sin(angle) * reach)}px`, "--turn": `${(i % 2 ? 1 : -1) * (120 + ((i * 37) % 200))}deg`, "--wait": `${(i % 5) * 20}ms` } as CSSProperties;
});

/** The end of onboarding: the friends lean over your new profile. Show it only once the profile is saved. */
export function AllSet({ profile, home, edit }: { profile: ProfilePreview; home: string; edit: string }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <div className="absolute inset-0 -z-10"><Sky /></div>
      <main className="relative mx-auto flex w-full max-w-[30.5rem] flex-1 flex-col px-(--gutter) pt-[calc(env(safe-area-inset-top)+40px)] pb-[max(12px,env(safe-area-inset-bottom))] text-center md:justify-center md:py-8 [@media(max-height:700px)]:pt-[calc(env(safe-area-inset-top)+20px)]">
        <h1 className="animate-lift text-hero font-bold tracking-tight max-xs:text-display">You&apos;re all set<span className="text-accent-text">.</span></h1>
        <p className="mt-2 text-ink-soft">Here&apos;s how homies will see you.</p>

        <div className="my-auto pt-6 md:my-0">
          <div aria-hidden="true" className="relative mx-auto -mb-2 aspect-[5/3] h-[clamp(96px,25dvh,220px)] max-w-full animate-lift [@media(max-height:600px)]:h-[17dvh]">
            <div className={`absolute inset-0 ${css.shoulder}`}>
            <Image src={friends} alt="" fill priority sizes="368px" className="object-contain object-bottom" /></div>
          </div>
          <section aria-label="Your profile" className="relative animate-rise rounded-card bg-surface p-4 text-left shadow-card">
            <div className="flex items-center gap-4">
              <span className="grid size-18 shrink-0 place-items-center rounded-panel bg-sage text-primary"><UserRound size={34} strokeWidth={1.75} aria-hidden="true" /></span>
              <div className="min-w-0">
                <h2 className="truncate text-heading leading-tight font-semibold">{profile.name}, {profile.age}</h2>
                <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                  <Fact icon={<MapPin size={16} />}>{profile.area}</Fact>
                  <Fact icon={<Wallet size={16} />}>{profile.budget}</Fact>
                </ul>
              </div>
            </div>
            <LifestyleChips ids={profile.lifestyle} shared size="sm" className="mt-4" />
          </section>
        </div>

        <div className="mt-auto pt-6 md:mt-0">
          <Link href={home} className={buttonClass({ variant: "raised", size: "lg", full: true })}>Meet some homies</Link>
          <Link href={edit} className="mt-1 inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-primary">Edit my profile</Link>
        </div>
        <div aria-hidden="true" className={css.confetti}>{PIECES.map((style, i) => <i key={i} className={TONES[i % 3]} style={style} />)}</div>
      </main>
    </div>
  );
}
