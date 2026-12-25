import type { CSSProperties } from "react";
import css from "./onboarding.module.css";

// Where each piece of confetti lands around the photo, from the mockup: x, y, turn, colour. No turn means a dot.
const PIECES: [number, number, number | null, string][] = [
  [0, -96, null, "bg-primary"], [-56, -79, 25, "bg-mint"], [55, -79, -18, "bg-accent"], [-79, -68, null, "bg-accent"], [79, -68, null, "bg-mint"],
  [-134, -32, 72, "bg-primary"], [133, -32, -62, "bg-primary"], [-112, 0, null, "bg-mint"], [113, 0, null, "bg-primary"],
  [-134, 37, -66, "bg-accent"], [133, 37, 66, "bg-accent"], [-79, 67, null, "bg-primary"], [79, 67, null, "bg-mint"],
  [-55, 83, -22, "bg-mint"], [55, 83, 25, "bg-primary"], [0, 95, null, "bg-accent"],
];

/** One small burst that lands around whatever it sits behind, and stays there. The parent needs `relative isolate`. */
export function Confetti() {
  return (
    <div aria-hidden="true" className={css.confetti}>
      {PIECES.map(([x, y, turn, color], i) => <i key={i} data-dot={turn === null || undefined} className={color} style={{ "--x": `${x}px`, "--y": `${y}px`, "--turn": `${turn ?? 0}deg`, "--wait": `${(i % 4) * 30}ms` } as CSSProperties} />)}
    </div>
  );
}
