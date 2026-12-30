import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Hand-drawn 24px icons in three brand colours: forest lines, sage fills, one gold accent.
const LINE = { stroke: "var(--icon-line)", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const MINT = "var(--icon-fill)";
const POP = "var(--icon-pop)";
const PAPER = "var(--surface)";

const ICONS = {
  house: (
    <>
      <path d="M5.5 10.5V19a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-8.5L12 5z" fill={PAPER} />
      <path d="M2.8 11.6 11 4.4a1.5 1.5 0 0 1 2 0l8.2 7.2" fill="none" />
      <path d="M10 20.5V16a2 2 0 0 1 4 0v4.5z" fill={MINT} />
      <circle cx="12" cy="10.6" r="1.4" fill={POP} />
    </>
  ),
  key: (
    <>
      <path d="m11.2 12.8-7 7v1.7h3.2v-2.2h2.2v-2.2h2l1.4-1.4" fill={PAPER} />
      <circle cx="15.3" cy="8.7" r="5.7" fill={MINT} />
      <circle cx="16.9" cy="7.1" r="1.7" fill={POP} />
    </>
  ),
  carrot: (
    <>
      <path d="M13.5 8.5c2 .3 2.7 1 3 3-2 4-6.5 7.3-12 9 1.7-5.5 5-10 9-12z" fill={POP} />
      <path d="M14.5 9.5c-.8-2.5 0-4.5 2-6 .8 1.2 1 2.2.8 3.3 1.2-.2 2.2 0 3.4.8-1.5 2-3.5 2.8-6.2 1.9z" fill={MINT} />
      <path d="m10 12.5 1.7 1.7M8.5 16l1.3 1.3" fill="none" />
    </>
  ),
  salad: (
    <>
      <path d="M7.5 11C6 7.5 8 4.5 11.5 4c1.2 3 .3 5.8-1.5 7" fill={MINT} />
      <circle cx="15.5" cy="8.5" r="3" fill={POP} />
      <path d="M3 11.5h18a9 9 0 0 1-5.5 8h-7a9 9 0 0 1-5.5-8z" fill={PAPER} />
    </>
  ),
  egg: (
    <>
      <path d="M4 13.5c-1-4 2-5 4-7.5s6-3.5 8.5-.5 1 4.5 3 7-1.5 6.5-5 6-4 1.5-7 .5-3-3.5-3.5-5.5z" fill={PAPER} />
      <circle cx="12" cy="12" r="3.6" fill={POP} />
    </>
  ),
  sprout: (
    <>
      <path d="M12 20v-8" fill="none" />
      <path d="M12 13c-5 .5-8-2-8-7 5-.5 8 2 8 7z" fill={MINT} />
      <path d="M12 11c0-4 2.5-6.5 8-6.5 0 5-3 7-8 6.5z" fill={MINT} />
      <path d="M7 20.5h10" fill="none" stroke={POP} />
    </>
  ),
  plate: (
    <>
      <path d="M4 16a8 8 0 0 1 16 0z" fill={MINT} />
      <circle cx="12" cy="6.3" r="1.5" fill={POP} />
      <path d="M2.5 19h19" fill="none" />
      <path d="M8 13.5a4.5 4.5 0 0 1 2.5-2.7" fill="none" />
    </>
  ),
  drumstick: (
    <>
      <path d="m10 14-4 4a1.8 1.8 0 1 1-2.5 1 1.8 1.8 0 1 1 1-2.5l4-4" fill={PAPER} transform="translate(1.5 -.5)" />
      <path d="M9.5 15c-2-3-1-7 2-9.5s7-2.5 8.5 0 0 6-2.5 8-5.5 3-8 1.5z" fill={POP} />
      <path d="M15 6.5c1.5-.5 2.5 0 3 1" fill="none" stroke={PAPER} />
    </>
  ),
  speech: (
    <>
      <path d="M10 14.5h7.5l3 2.5V9.5a3 3 0 0 0-3-3H15" fill={POP} />
      <path d="M6 4h7.5a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H8.5L4 17.5V14a3 3 0 0 1-1-2.3V7a3 3 0 0 1 3-3z" fill={MINT} />
      <path d="M7 8h5.5M7 11h3.5" fill="none" />
    </>
  ),
  sunrise: (
    <>
      <path d="M6.5 16a5.5 5.5 0 0 1 11 0z" fill={POP} />
      <path d="M2.5 16h19M6 19.5h12M12 4.5V7M4.8 8.3l1.7 1.6M19.2 8.3l-1.7 1.6" fill="none" />
    </>
  ),
  moon: (
    <>
      <path d="M19.5 14.5A8 8 0 1 1 10 4.5a6.5 6.5 0 0 0 9.5 10z" fill={MINT} />
      <path d="m17 4 .8 1.9 1.9.8-1.9.8L17 9.4l-.8-1.9-1.9-.8 1.9-.8z" fill={POP} />
    </>
  ),
  spray: (
    <>
      <path d="M8 11h7l1 8.5a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 7 19.5z" fill={MINT} />
      <path d="M9.5 11V8H7.5V4H15l1.5 2.5H13V11" fill={PAPER} />
      <path d="M19.5 4v.01M21 6.5v.01M19.5 9v.01" fill="none" stroke={POP} strokeWidth="2.4" />
    </>
  ),
  basket: (
    <>
      <path d="M7 10c0-3 1.5-5.5 4-5.5 1.5-1.2 5 0 6 5.5" fill={POP} />
      <path d="M3.5 10h17l-1.7 9a1.5 1.5 0 0 1-1.5 1.2H6.7A1.5 1.5 0 0 1 5.2 19z" fill={MINT} />
      <path d="M9 13.5v3.5M12 13.5v3.5M15 13.5v3.5" fill="none" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 15v-2.5a8 8 0 0 1 16 0V15" fill="none" />
      <rect x="3" y="13" width="5" height="7.5" rx="2.2" fill={POP} />
      <rect x="16" y="13" width="5" height="7.5" rx="2.2" fill={POP} />
    </>
  ),
  guests: (
    <>
      <path d="M11.5 19.5c0-3.5 2-5.5 4.7-5.5s4.8 2 4.8 5.5z" fill={POP} />
      <circle cx="16.2" cy="9.3" r="2.5" fill={PAPER} />
      <path d="M2.5 19.5c0-4 2.5-6.5 5.7-6.5s5.8 2.5 5.8 6.5z" fill={MINT} />
      <circle cx="8.2" cy="7.5" r="3" fill={PAPER} />
    </>
  ),
  laptop: (
    <>
      <rect x="4.5" y="5" width="15" height="10.5" rx="1.8" fill={MINT} />
      <path d="M2.5 18.5h19" fill="none" />
      <path d="M12 12.3 9.9 10.2a1.3 1.3 0 0 1 2.1-1.5 1.3 1.3 0 0 1 2.1 1.5z" fill={POP} strokeWidth="1" />
    </>
  ),
  smokefree: (
    <>
      <circle cx="12" cy="12" r="9" fill={PAPER} />
      <rect x="6" y="11.5" width="9" height="3" rx=".8" fill={MINT} />
      <path d="M17.5 11.5v3M15 8.7c1.5 0 2.5.6 2.5 1.5" fill="none" />
      <path d="m5.7 5.7 12.6 12.6" fill="none" stroke={POP} strokeWidth="2.2" />
    </>
  ),
  paw: (
    <>
      <path d="M12 12c2.5 0 5 2.5 5 5s-2 3-5 2.5c-3 .5-5 0-5-2.5s2.5-5 5-5z" fill={POP} />
      <ellipse cx="5.5" cy="11.5" rx="1.8" ry="2.3" fill={MINT} />
      <ellipse cx="9.5" cy="7" rx="1.9" ry="2.5" fill={MINT} />
      <ellipse cx="14.5" cy="7" rx="1.9" ry="2.5" fill={MINT} />
      <ellipse cx="18.5" cy="11.5" rx="1.8" ry="2.3" fill={MINT} />
    </>
  ),
  chai: (
    <>
      <path d="M6 9.5h10l-1 9a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8z" fill={PAPER} />
      <path d="M6.4 13h9.2l-.6 5.5a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8z" fill={POP} />
      <path d="M15.7 11.5h1.8a2 2 0 0 1 0 5h-2.3M9.5 6.5c-1-1.2 1-1.8 0-3M13 6.5c-1-1.2 1-1.8 0-3" fill="none" />
    </>
  ),
  pot: (
    <>
      <path d="M5 11h14v5.5a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 5 16.5z" fill={MINT} />
      <path d="M5 8.5a7.5 3.5 0 0 1 14 0V11H5z" fill={POP} />
      <path d="M2.5 13H5M19 13h2.5M12 5.2V3.5" fill="none" />
    </>
  ),
  gamepad: (
    <>
      <path d="M7.5 7.5h9a5 5 0 0 1 4.9 4.2l.7 4.2a2.4 2.4 0 0 1-4.3 1.8L16 15.5H8l-1.8 2.2a2.4 2.4 0 0 1-4.3-1.8l.7-4.2a5 5 0 0 1 4.9-4.2z" fill={MINT} />
      <path d="M8 9.8v3.4M6.3 11.5h3.4" fill="none" />
      <circle cx="16.2" cy="11.5" r="1.5" fill={POP} />
    </>
  ),
  sparkles: (
    <>
      <path d="M10 4.5c.8 4.2 2.3 5.7 6.5 6.5-4.2.8-5.7 2.3-6.5 6.5-.8-4.2-2.3-5.7-6.5-6.5 4.2-.8 5.7-2.3 6.5-6.5z" fill={MINT} />
      <path d="M18 14.5c.4 2 1 2.6 3 3-2 .4-2.6 1-3 3-.4-2-1-2.6-3-3 2-.4 2.6-1 3-3z" fill={POP} />
      <path d="M18.5 3.5v3M17 5h3" fill="none" />
    </>
  ),
  dumbbell: (
    <>
      <path d="M8 12h8" fill="none" strokeWidth="2.6" />
      <rect x="5" y="6.5" width="3.5" height="11" rx="1.3" fill={MINT} />
      <rect x="15.5" y="6.5" width="3.5" height="11" rx="1.3" fill={MINT} />
      <rect x="2.3" y="9" width="2.7" height="6" rx="1" fill={POP} />
      <rect x="19" y="9" width="2.7" height="6" rx="1" fill={POP} />
    </>
  ),
  bag: (
    <>
      <path d="M8.5 8V6a1.8 1.8 0 0 1 1.8-1.8h3.4A1.8 1.8 0 0 1 15.5 6v2" fill="none" />
      <rect x="3" y="8" width="18" height="11.5" rx="2.2" fill={MINT} />
      <path d="M3.2 12.5c5.5 2.2 12.1 2.2 17.6 0" fill="none" />
      <rect x="10.3" y="12" width="3.4" height="3.6" rx="1" fill={POP} />
    </>
  ),
  bus: (
    <>
      <rect x="4.5" y="4" width="15" height="14" rx="2.5" fill={MINT} />
      <path d="M4.5 12h15" fill="none" />
      <path d="M7 6.8h10V12H7z" fill={PAPER} />
      <path d="M8 15v.01M16 15v.01" fill="none" stroke={POP} strokeWidth="2.4" />
      <path d="M7.5 18v2M16.5 18v2" fill="none" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type LifestyleIconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as LifestyleIconName[];

export function LifestyleIcon({ name, size = 22, className }: { name: LifestyleIconName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={cn("shrink-0", className)} aria-hidden="true" {...LINE}>
      {ICONS[name]}
    </svg>
  );
}
