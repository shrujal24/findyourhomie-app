import { useId } from "react";
import { cn } from "@/lib/cn";

/**
 * A faint line drawing of the neighbourhood, behind Homies and Rooms from tablets up, where the cards leave
 * room around them. A street runs along the foot and small everyday things float above it. Phones have no
 * spare room, so they don't get it. It never moves, and it is only decoration. `inline` keeps it inside its parent, for the style guide.
 */
export function Neighbourhood({ inline = false }: { inline?: boolean }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={cn(
        "pointer-events-none text-mint opacity-60",
        inline
          ? "h-full w-full"
          : "fixed top-0 left-0 -z-10 hidden h-[calc(100%-var(--nav-h)-env(safe-area-inset-bottom))] w-full md:block lg:left-(--sidebar-w) lg:h-full lg:w-[calc(100%-var(--sidebar-w))]",
      )} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <pattern id={`${id}sky`} width="620" height="520" patternTransform="translate(0 84)" patternUnits="userSpaceOnUse">{THINGS}</pattern>
        <pattern id={`${id}street`} width="1240" height="260" patternUnits="userSpaceOnUse">{STREET}</pattern>
      </defs>
      <rect y="84" width="100%" height="100%" fill={`url(#${id}sky)`} stroke="none" className="[mask-image:linear-gradient(black_calc(100%-420px),transparent_calc(100%-330px))]" />
      {/* Its own small window at the foot of the page, so the street always stands on the bottom edge. */}
      <svg y="100%" overflow="visible"><g transform="translate(0 -260)"><rect width="4000" height="260" fill={`url(#${id}street)`} stroke="none" /></g></svg>
    </svg>
  );
}

const THINGS = (
  <>
    {/* Chai */}
    <g transform="translate(46 60)"><path d="M4 22h42l-5 36a7 7 0 0 1-7 6H16a7 7 0 0 1-7-6ZM45 30h7a8 8 0 0 1 0 17h-9M18 13c-5-6 5-8 0-14M32 13c-5-6 5-8 0-14" /></g>
    {/* A key with a heart */}
    <g transform="translate(196 30) rotate(18 30 40)"><circle cx="24" cy="24" r="18" /><path d="M24 32c-14-9-7-17 0-10 7-7 14 1 0 10ZM24 42v44M24 72h12M24 84h9" /></g>
    {/* Moon and stars */}
    <g transform="translate(352 34)"><path d="M46 40A24 24 0 1 1 20 8a19 19 0 0 0 26 32ZM54 6v10M49 11h10M66 28v6M63 31h6" /></g>
    {/* Headphones */}
    <g transform="translate(506 66)"><path d="M6 42v-8a26 26 0 0 1 52 0v8" /><rect x="0" y="38" width="13" height="24" rx="6" /><rect x="51" y="38" width="13" height="24" rx="6" /></g>
    {/* Samosa */}
    <g transform="translate(116 208)"><path d="M30 4c3-2 6 0 8 4l22 38c3 5 1 9-5 9H9c-6 0-8-4-5-9ZM34 8C28 24 22 40 12 54M12 40l6 3M17 31l6 3M22 22l6 3M66 60a9 6 0 0 0 18 0ZM64 60h22" /></g>
    {/* Hello */}
    <g transform="translate(272 184)"><path d="M10 4h58a9 9 0 0 1 9 9v27a9 9 0 0 1-9 9H34L18 62V49h-8a9 9 0 0 1-9-9V13a9 9 0 0 1 9-9ZM39 38c-18-12-8-22 0-13 8-9 18 1 0 13Z" /></g>
    {/* Cricket */}
    <g transform="translate(438 190) rotate(28 20 40)"><path d="M16 26h14l4 52a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5ZM19 26V4h8v22M19 11h8M19 18h8" /><circle cx="56" cy="70" r="10" /><path d="M50 63c4 4 5 9 3 16" /></g>
    {/* House plant */}
    <g transform="translate(28 356)"><path d="M14 44h36l-5 30H19ZM32 44V22M32 34C16 34 10 24 11 12c13 0 21 8 21 22ZM32 28c0-14 8-22 21-22 1 13-6 22-21 22Z" /></g>
    {/* Moving box */}
    <g transform="translate(206 376)"><path d="M4 22h64v44H4ZM4 22 14 6h44l10 16M36 6v16M28 22v13h16V22M50 56h10" /></g>
    {/* Cloud */}
    <g transform="translate(372 344)"><path d="M20 40h52a15 15 0 0 0 2-30A22 22 0 0 0 33 12 14 14 0 0 0 20 40Z" /></g>
    {/* A pot on the stove */}
    <g transform="translate(518 366)"><path d="M8 28h54v24a13 13 0 0 1-13 13H21A13 13 0 0 1 8 52ZM0 36h8M62 36h8M12 28c2-15 44-15 46 0M35 16v-6" /></g>
  </>
);

// Everything stands on y = 256.
const STREET = (
  <>
    <path d="M0 256h1240" />
    {/* Two houses with a string of lights between them */}
    <path d="M28 256v-92l52-46 52 46v92M20 171l60-53 60 53M66 256v-44a14 14 0 0 1 28 0v44M46 180h22v22H46ZM94 180h22v22H94ZM57 180v22M105 180v22M108 134v-24h13v36" />
    <path d="M172 256V150h92v106M164 150h108l-14-26h-80ZM188 170h20v24h-20ZM228 170h20v24h-20ZM206 256v-40h24v40" />
    <path d="M140 171c8 14 20 14 32 2M147 180v5M156 183v5M165 180v5" />
    {/* Tree */}
    <path d="M318 256v-66M318 214l15-15M318 206l-12-12M296 188c-18-2-20-24-5-29-3-20 21-30 33-17 14-8 32 5 26 21 14 6 10 27-6 26Z" />
    {/* The tower */}
    <path d="M410 256l9-122M438 256l-9-122M404 256h40M419 134h10M406 122h36l5-7-5-7h-36l-5 7ZM412 108l3-10h18l3 10M420 98l1-22h6l1 22M424 76V22M417 160h14M415 190h18M412 222h24" />
    {/* Apartments */}
    <path d="M482 256V104h84v152M494 104V88h26v16M498 124h16v18h-16ZM534 124h16v18h-16ZM498 160h16v18h-16ZM534 160h16v18h-16ZM498 196h16v18h-16ZM534 196h16v18h-16ZM514 256v-24h20v24M566 148h34v108M578 166h10M578 188h10M578 210h10" />
    {/* Streetcar */}
    <path d="M640 238v-54a12 12 0 0 1 12-12h172a12 12 0 0 1 12 12v54ZM640 212h196M656 186h30v26h-30ZM698 186h30v26h-30ZM782 186h38v26h-38ZM740 238v-52h30v52M755 186v52M738 172l-16-26M690 146h64" />
    <circle cx="676" cy="244" r="12" /><circle cx="800" cy="244" r="12" />
    {/* Corner shop */}
    <path d="M876 256V166h116v90M868 166l10-28h112l10 28a14 14 0 0 1-26 6 15 15 0 0 1-27 0 15 15 0 0 1-26 0 15 15 0 0 1-27 0 14 14 0 0 1-26-6ZM890 192h46v38h-46ZM952 256v-64h26v64M970 224v5M902 230v-12a5 5 0 0 1 10 0v12M916 230v-9a5 5 0 0 1 10 0v9" />
    {/* Bicycle */}
    <circle cx="1040" cy="238" r="18" /><circle cx="1096" cy="238" r="18" />
    <path d="M1040 238l16-30h28l12 30M1056 208l14 30 14-30M1040 238h30M1050 200h12M1084 208l-4-12h12" />
    {/* Row house */}
    <path d="M1136 256V146l38-32 38 32v110M1128 153l46-39 46 39M1164 134h20v18h-20ZM1150 170h18v22h-18ZM1182 170h18v22h-18ZM1164 256v-40h20v40M1156 256h36" />
  </>
);
