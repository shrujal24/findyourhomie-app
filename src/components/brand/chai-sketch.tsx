import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import css from "./chai-sketch.module.css";

const nth = (n: number) => ({ "--n": n }) as CSSProperties;

/**
 * A line sketch of two homies having chai together, asked for by Shrujal, for while something loads or can't. It is part of the
 * page, so it needs no download of its own. `still` stops it, for when nothing is on its way.
 */
export function ChaiSketch({ still = false, className }: { still?: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 160" fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={cn(css.scene, still && css.still, "stroke-ink", className)}>
      {/* The one on the left, with a bun. */}
      <g className={css.lean}>
        <circle cx={58} cy={34} r={9} className="fill-canvas" />
        <path d="M22 142C18 88 30 43 60 43s43 45 39 99" className="fill-canvas" />
        <path d="M36 66c8-13 34-17 47-2" />
        <path d="M64 82v3M81 82v3M67 96c4 5 10 5 13 0" />
      </g>
      {/* The one on the right, with glasses. */}
      <g className={cn(css.lean, css.other)}>
        <path d="M141 142c-4-54 9-99 39-99s42 45 38 99" className="fill-canvas" />
        <path d="M160 57c5-9 11-3 15-9 4 7 11 1 16 8" />
        <circle cx={159} cy={83} r={7.5} /><circle cx={179} cy={83} r={7.5} /><path d="M166.5 82c2-2 3-2 5 0M160 99c4 5 10 5 13 0" />
      </g>
      {/* Their cups, held out over the table. */}
      <g className={css.sip}>
        <path d="M72 128c8 5 16 4 23-3" />
        <path d="M94 111h19l-3 19h-13z" className="fill-accent" />
      </g>
      <g className={cn(css.sip, css.other)}>
        <path d="M168 128c-8 5-16 4-23-3" />
        <path d="M127 111h19l-3 19h-13z" className="fill-accent" />
      </g>
      <g className="stroke-line-strong">
        <path d="M103 101c-4-5 4-8 0-13" className={css.steam} />
        <path d="M137 101c-4-5 4-8 0-13" className={css.steam} style={nth(1)} />
      </g>
      {/* What brings them together. */}
      <g className={css.steam} style={nth(2)}><path d="M112 55.5V71h16V55.5L120 48z" className="fill-accent" /><path d="M109 58l11-10 11 10" /></g>
      <path d="M8 143h224M44 143v12M196 143v12" />
    </svg>
  );
}
