"use client";

import Image, { type StaticImageData } from "next/image";
import { Sparks } from "@/components/welcome/shapes";
import { cn } from "@/lib/cn";
// Cut from the approved mockup until the separate files arrive. Replace these three, and nothing else changes.
import house from "../../../designs/04-onboarding/assets/house-from-mockup.png";
import doorKey from "../../../designs/04-onboarding/assets/key-from-mockup.png";
import mugs from "../../../designs/04-onboarding/assets/mugs-from-mockup.png";
import { Tick } from "./step";

export type Intent = "need" | "have" | "together";

const INTENTS: { id: Intent; art: StaticImageData; title: string; text: string }[] = [
  { id: "need", art: house, title: "I need a room", text: "Find a place with people you'll like" },
  { id: "have", art: doorKey, title: "I have a room to fill", text: "Find someone who fits your home" },
  { id: "together", art: mugs, title: "Find homies to rent together", text: "Team up, then look for a place" },
];

/**
 * The first question. Real radio buttons lie over each row, so the whole row is one target, and arrow keys and
 * screen readers work as people expect.
 */
export function IntentCards({ value, onChange }: { value: Intent | null; onChange: (value: Intent) => void }) {
  return (
    <fieldset className="stagger grid gap-4 [@media(max-height:700px)]:gap-3">
      <legend className="sr-only">What brings you here?</legend>
      {INTENTS.map(({ id, art, title, text }) => {
        const on = value === id;
        return (
          <label key={id} className={cn("relative flex min-h-24 cursor-pointer items-center gap-2 rounded-panel border-2 py-1 pr-3 pl-2 transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary active:scale-[0.98] sm:gap-4 sm:pr-4 sm:pl-4", on ? "border-primary bg-surface-soft" : "border-surface bg-surface shadow-sticker")}>
            <input type="radio" name="intent" value={id} checked={on} onChange={() => onChange(id)} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none" />
            <Image src={art} alt="" loading="eager" sizes="96px" className={cn("size-20 shrink-0 transition-transform duration-base ease-spring xs:size-21", on && "scale-110")} />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-body leading-tight font-semibold tracking-tight text-balance sm:text-lead">{title}</span>
              <span className="mt-1 block text-small tracking-tight text-balance">{text}</span>
            </span>
            <span className="relative">
              <Tick on={on} />
              <Sparks className={cn("absolute bottom-[80%] left-[55%] w-5 text-accent transition duration-base ease-spring", !on && "scale-0 opacity-0")} />
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
