"use client";

import Image, { type StaticImageData } from "next/image";
import { Sparks, Tree } from "@/components/welcome/shapes";
import { cn } from "@/lib/cn";
import type { Intent } from "@/lib/onboarding/questions";
// Cut from the approved mockup until the separate files arrive. Replace these three, and nothing else changes.
import house from "../../../designs/04-onboarding/assets/house-from-mockup.png";
import doorKey from "../../../designs/04-onboarding/assets/key-from-mockup.png";
import mugs from "../../../designs/04-onboarding/assets/mugs-from-mockup.png";
import skyline from "../../../designs/02-account/FYH-auth-v5/assets/toronto-skyline.svg";
import { Homie } from "./homie";
import css from "./onboarding.module.css";
import { Step, Tick, type StepProps } from "./step";

const INTENTS: { id: Intent; art: StaticImageData; title: string; text: string }[] = [
  { id: "need", art: house, title: "I need a room", text: "Find a place with people you'll like" },
  { id: "have", art: doorKey, title: "I have a room to fill", text: "Find someone who fits your home" },
  { id: "together", art: mugs, title: "Find homies to rent together", text: "Team up, then look for a place" },
];

type Props = Pick<StepProps, "onBack" | "onContinue" | "saving" | "problem" | "progress" | "label"> & { value: Intent[]; onChange: (value: Intent[]) => void; early: boolean };

/** The first question, and the only one that needs an answer. More than one can fit. */
export function IntentQuestion({ value, onChange, early, ...step }: Props) {
  return (
    <Step title="What brings you here?" hint="Pick all that fit. A few quick questions, then you're in." ready={value.length > 0} nudge={early && !value.length ? "Pick at least one to continue." : undefined} wide foot={<><City /><Homie cheer={value} /></>} {...step}>
      {({ labelledBy, describedBy }) => <IntentCards value={value} onChange={onChange} labelledBy={labelledBy} describedBy={describedBy} />}
    </Step>
  );
}

function City() {
  return (
    <div aria-hidden="true" className={css.city}>
      <Tree className="bottom-0 left-0 h-20 text-mint" />
      <Tree className="bottom-0 left-[17%] h-12 text-mint" />
      <Image src={skyline} alt="" loading="eager" className="absolute right-0 bottom-0 h-auto w-3/4" />
    </div>
  );
}

/** Real checkboxes lie over each row, so the whole row is one target, and keyboards work as people expect. */
function IntentCards({ value, onChange, labelledBy, describedBy }: Pick<Props, "value" | "onChange"> & { labelledBy: string; describedBy?: string }) {
  return (
    <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className="grid gap-4 [@media(max-height:740px)]:gap-3">
      {INTENTS.map(({ id, art, title, text }) => {
        const on = value.includes(id);
        return (
          <label key={id} className={cn("relative flex min-h-24 cursor-pointer items-center gap-2 rounded-panel border-2 py-1 pr-3 pl-2 transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary active:scale-[0.98] sm:gap-4 sm:pr-4 sm:pl-4", on ? "border-primary bg-surface-soft" : "border-surface bg-surface shadow-sticker")}>
            <input type="checkbox" name="intent" value={id} checked={on} onChange={() => onChange(INTENTS.map((i) => i.id).filter((i) => (i === id ? !on : value.includes(i))))} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none" />
            <Image src={art} alt="" loading="eager" sizes="96px" className={cn("pointer-events-none size-20 shrink-0 transition-transform duration-base ease-spring xs:size-21", on && "scale-110")} />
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
    </div>
  );
}
