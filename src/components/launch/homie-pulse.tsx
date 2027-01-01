import type { CSSProperties } from "react";
import logo from "../../../public/brand/homie-mark.webp";
import { TAGLINE } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import css from "./pulse.module.css";

const nth = (n: number) => ({ "--n": n }) as CSSProperties;

/**
 * Our signature moment: the logo arrives, its heart beats once, and three rings travel outward. It plays once
 * when it appears. Give it a new `key` to play it again. For emotional moments only: launch, a match, an
 * accepted request, finishing onboarding. It takes up `size`, and the rings reach three times that.
 */
export function HomiePulse({ size, tone = "forest", quick = false }: { size?: number; tone?: "forest" | "light"; /** Twice as fast, for a moment inside the app. */ quick?: boolean }) {
  return (
    <div aria-hidden="true" className={cn(css.pulse, tone === "light" && css.onLight)} style={{ ...(size && { "--size": `${size}px` }), ...(quick && { "--k": 0.5 }) } as CSSProperties}>
      <i className={css.glow} />
      {[0, 1, 2].map((n) => <i key={n} className={css.ring} style={nth(n)} />)}
      {/* A plain img: this is on screen before the app has started, and it needs no resizing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo.src} alt="" width={logo.width} height={logo.height} fetchPriority="high" className={css.logo} />
    </div>
  );
}

/** The splash screen: the logo, our name and the line under it on solid forest green, nothing else. `SplashScreen` decides when it shows. */
export function SplashLayers() {
  return (
    <>
      <div className={css.stage}>
        <div className={css.brand}><HomiePulse /></div>
        <div className={css.word}><span>findyour<b>homie</b></span><p>{TAGLINE}</p></div>
      </div>
      <i className={css.bloom} />
    </>
  );
}

export const splashClass = css.splash;
