"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { Sparks } from "@/components/welcome/shapes";
import { cn } from "@/lib/cn";
import { DURATION, EASE } from "@/lib/tokens";
import homie from "../../../designs/04-onboarding/assets/food/homie.png";
import css from "./onboarding.module.css";

type Props = {
  /** Something from our own artwork to keep the homie company. */
  beside?: StaticImageData;
  /** Faces the other way, for variety. */
  flip?: boolean;
  /** The answer so far. The homie gives one small hop each time it changes. */
  cheer?: unknown;
};

/** The clay homie, popping up from behind Continue. It moves once and rests, and hides when there is no room. */
export function Homie({ beside, flip, cheer }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mood = JSON.stringify(cheer ?? null);
  const last = useRef(mood);
  useEffect(() => {
    if (last.current === mood) return;
    last.current = mood;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) ref.current?.animate([{ transform: "none" }, { transform: "translateY(-9px) rotate(-2deg)", offset: 0.4 }, { transform: "none" }], { duration: DURATION.slow, easing: EASE.out });
  }, [mood]);
  return (
    <div aria-hidden="true" className={cn(css.homie, flip && css.flip)}>
      <div ref={ref} className={css.body}><Image src={homie} alt="" loading="eager" sizes="180px" /></div>
      {beside ? <Image src={beside} alt="" loading="eager" sizes="72px" className={css.beside} /> : <Sparks className="text-accent" />}
    </div>
  );
}
