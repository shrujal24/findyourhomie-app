"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { LifestyleIcon, type LifestyleIconName } from "@/components/brand/lifestyle-icon";
import { Sparks, Tower, Tree } from "@/components/welcome/shapes";
import { cn } from "@/lib/cn";
import friends from "../../../designs/01-welcome/assets/characters-welcome.png";
import css from "./onboarding.module.css";
import { Tick } from "./step";

export type Intent = "need" | "have" | "together";

const INTENTS: { id: Intent; icon: LifestyleIconName; title: string; text: string }[] = [
  { id: "need", icon: "house", title: "I need a room", text: "Find a place with people you'll like" },
  { id: "have", icon: "key", title: "I have a room to fill", text: "Find someone who fits your home" },
  { id: "together", icon: "guests", title: "Find homies to rent together", text: "Team up, then look for a place" },
];

type Props = { value: Intent | null; onChange: (value: Intent) => void };

/** Real radio buttons, hidden behind each row, so arrow keys and screen readers work as people expect. */
function Radio({ id, value, onChange }: Props & { id: Intent }) {
  return <input type="radio" name="intent" value={id} checked={value === id} onChange={() => onChange(id)} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel" />;
}

/** Direction A: three solid choices. The organic patch holds an icon now, and a clay object once it is supplied. */
export function IntentCards({ value, onChange }: Props) {
  return (
    <fieldset className="stagger grid gap-3">
      <legend className="sr-only">What brings you here?</legend>
      {INTENTS.map(({ id, icon, title, text }) => {
        const on = value === id;
        return (
          <label key={id} className={cn("relative flex min-h-24 cursor-pointer items-center gap-4 rounded-panel border-2 p-3 pr-4 transition duration-fast active:scale-[0.98] max-xs:gap-3", on ? "border-primary bg-surface-soft" : "border-surface bg-surface shadow-sticker")}>
            <Radio id={id} value={value} onChange={onChange} />
            <span className={cn(css.patch, "relative grid size-16 shrink-0 place-items-center transition duration-base ease-spring max-xs:size-13", on ? "scale-108 bg-surface" : "bg-sage")}>
              <LifestyleIcon name={icon} size={40} />
              <Sparks className={cn("absolute -top-1 -right-2 w-5 text-accent transition duration-base ease-spring", !on && "scale-0 opacity-0")} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lead leading-tight font-semibold text-balance">{title}</span>
              <span className="mt-1 block text-small text-balance text-ink-soft">{text}</span>
            </span>
            <Tick on={on} />
          </label>
        );
      })}
    </fieldset>
  );
}

/** Direction B: plain rows, with one soft highlight that slides to the chosen one. The picture does the talking. */
export function IntentRows({ value, onChange }: Props) {
  const at = INTENTS.findIndex(({ id }) => id === value);
  return (
    <fieldset className="relative grid auto-rows-fr">
      <legend className="sr-only">What brings you here?</legend>
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1/3 rounded-panel border-2 border-primary bg-surface transition duration-base ease-glide", at < 0 && "opacity-0")} style={{ transform: `translateY(${Math.max(at, 0) * 100}%)` }} />
      {INTENTS.map(({ id, title, text }, i) => (
        <label key={id} className="relative flex min-h-19 cursor-pointer items-center gap-3 rounded-panel px-4 py-2">
          {i > 0 && <span aria-hidden="true" className={cn("absolute inset-x-4 top-0 h-px bg-line transition-opacity", (at === i || at === i - 1) && "opacity-0")} />}
          <Radio id={id} value={value} onChange={onChange} />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lead leading-tight font-semibold">{title}</span>
            <span className="mt-1 block text-small text-ink-soft">{text}</span>
          </span>
          <Tick on={value === id} />
        </label>
      ))}
    </fieldset>
  );
}

// Where the camera looks for each answer: sideways, down, and how close. Shares of the picture's own size.
const CAMERA: Record<Intent | "start", string> = {
  start: "translate(0, 2%) scale(1)",
  need: "translate(32%, 29%) scale(1.66)",
  have: "translate(-33%, 29%) scale(1.68)",
  together: "translate(0, 6%) scale(1.12)",
};

/** Our friends seen through a house-shaped window. One of them for a room, all three for renting together. */
export function HouseWindow({ value }: { value: Intent | null }) {
  const icon = INTENTS.find(({ id }) => id === value)?.icon;
  return (
    <div aria-hidden="true" className="relative mx-auto mt-3 h-[clamp(120px,34dvh,300px)] w-auto [@media(max-height:700px)]:h-[23dvh] [@media(max-height:600px)]:h-[17dvh] animate-lift split:mt-0 split:h-auto split:w-full" style={{ aspectRatio: "300 / 260" } as CSSProperties}>
      <svg width="0" height="0" className="absolute">
        <clipPath id="house-window" clipPathUnits="objectBoundingBox">
          <path d="M.445.022a.085.085 0 0 1 .11 0L.955.335A.12.12 0 0 1 1 .43V.88A.105.12 0 0 1 .895 1H.105A.105.12 0 0 1 0 .88V.43A.12.12 0 0 1 .045.335Z" />
        </clipPath>
      </svg>
      <div className={cn("absolute inset-0 bg-sage", css.window)}>
        <Tree className="bottom-[18%] left-[2%] h-[48%] text-primary/35" />
        <Tower className="right-[12%] bottom-[16%] h-[66%] text-primary/35" />
        <div className={cn("absolute inset-x-0 bottom-0 aspect-[5/3]", css.view)} style={{ transform: CAMERA[value ?? "start"] }}>
          <Image src={friends} alt="" fill priority sizes="(min-width: 900px) 800px, 560px" className="object-contain object-bottom" />
        </div>
      </div>
      {icon && (
        <span key={icon} className="absolute right-[-4%] bottom-[8%] grid size-16 animate-tick place-items-center rounded-full bg-surface shadow-float [@media(max-height:700px)]:size-11 split:size-20">
          <LifestyleIcon name={icon} className="size-3/5" />
        </span>
      )}
    </div>
  );
}
