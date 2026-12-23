import type { CSSProperties } from "react";
import logo from "../../../public/brand/logo-mark.webp";
import { TAGLINE } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import css from "./pulse.module.css";

const nth = (n: number) => ({ "--n": n }) as CSSProperties;

/**
 * Our signature moment: the logo arrives, its heart beats once, and three rings travel outward. It plays once
 * when it appears. Give it a new `key` to play it again. For emotional moments only: launch, a match, an
 * accepted request, finishing onboarding. It takes up `size`, and the rings reach three times that.
 */
export function HomiePulse({ size, tone = "teal" }: { size?: number; tone?: "teal" | "light" }) {
  return (
    <div aria-hidden="true" className={cn(css.pulse, tone === "light" && css.onLight)} style={size ? ({ "--size": `${size}px` } as CSSProperties) : undefined}>
      <i className={css.glow} />
      {[0, 1, 2].map((n) => <i key={n} className={css.ring} style={nth(n)} />)}
      {/* A plain img: this is on screen before the app has started, and it needs no resizing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo.src} alt="" width={logo.width} height={logo.height} fetchPriority="high" className={css.logo} />
    </div>
  );
}

const WAVES = [
  "M0 74C140 18 270 22 400 66s250 62 400 26 160-46 200-52",
  "M0 112C150 70 300 74 440 108s280 46 400 14 120-34 160-40",
];

/** Everything on the splash screen, in layers from back to front. `SplashScreen` decides when it shows. */
export function SplashLayers() {
  return (
    <>
      <i className={css.depth} />
      <div className={css.stage}>
        <i className={css.light} />
        {WAVES.map((d, n) => (
          <svg key={d} aria-hidden="true" viewBox="0 0 1000 200" preserveAspectRatio="none" className={css.wave} style={nth(n)}>
            <path d={`${d}V200H0Z`} /><path d={d} />
          </svg>
        ))}
        <div className={css.brand}><HomiePulse /></div>
        <div className={css.word}><span>findyour<b>homie</b></span><p>{TAGLINE}</p></div>
      </div>
      <i className={css.bloom} />
    </>
  );
}

export const splashClass = css.splash;
