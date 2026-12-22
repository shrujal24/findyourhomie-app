import type { HomieLook } from "@/lib/types";

const INK = "#2a1c18";

/** An original illustrated homie. `crop="face"` is for avatars. */
export function HomieArt({ look, crop = "bust", className }: { look: HomieLook; crop?: "bust" | "face"; className?: string }) {
  return (
    <svg
      viewBox={crop === "face" ? "80 48 240 240" : "0 0 400 440"}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      style={{ background: look.backdrop }}
    >
      <Backdrop />
      <BackHair look={look} />
      {/* neck, hoodie and hood */}
      <ellipse cx="200" cy="345" rx="92" ry="44" fill={look.top} />
      <ellipse cx="200" cy="345" rx="92" ry="44" fill="#000" opacity="0.14" />
      <path d="M168 270h64v62c0 22-64 22-64 0z" fill={look.skin} />
      <path d="M168 290c18 20 46 20 64 0v18c-18 18-46 18-64 0z" fill="#000" opacity="0.12" />
      <path d="M22 470c0-88 62-120 128-130 14 34 86 34 100 0 66 10 128 42 128 130z" fill={look.top} />
      <path d="M150 340c14 34 86 34 100 0l12 3c-14 52-110 52-124 0z" fill="#fff" opacity="0.16" />
      <path d="M176 372v44M224 372v44" stroke="#fff" strokeOpacity="0.75" strokeWidth="5" strokeLinecap="round" />
      {/* head */}
      <circle cx="124" cy="212" r="17" fill={look.skin} />
      <circle cx="276" cy="212" r="17" fill={look.skin} />
      <path d="M124 178c0-50 34-80 76-80s76 30 76 80v44c0 50-34 84-76 84s-76-34-76-84z" fill={look.skin} />
      <ellipse cx="150" cy="240" rx="16" ry="10" fill="#ff6b5b" opacity="0.28" />
      <ellipse cx="250" cy="240" rx="16" ry="10" fill="#ff6b5b" opacity="0.28" />
      {look.beard && (
        <path d="M123 214c2 60 32 98 77 98s75-38 77-98c-9 22-22 30-38 28-14-6-64-6-78 0-16 2-29-6-38-28z" fill={look.hair === "turban" ? INK : look.hairColor} />
      )}
      {/* face */}
      <path d="M152 184q15-12 30-3M218 181q15-9 30 3" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      {look.eyes === "open" ? (
        <g>
          <ellipse cx="167" cy="211" rx="8" ry="9.5" fill={INK} />
          <ellipse cx="233" cy="211" rx="8" ry="9.5" fill={INK} />
          <circle cx="170" cy="207" r="3" fill="#fff" />
          <circle cx="236" cy="207" r="3" fill="#fff" />
        </g>
      ) : (
        <path d="M155 212q12-14 24 0M221 212q12-14 24 0" fill="none" stroke={INK} strokeWidth="6.5" strokeLinecap="round" />
      )}
      <path d="M200 214q-9 18 4 19" fill="none" stroke="#000" strokeOpacity="0.25" strokeWidth="5" strokeLinecap="round" />
      {look.smile === "soft" ? (
        <path d="M170 254q30 26 60 0" fill="none" stroke={look.beard ? "#f2b8a5" : "#7c2a23"} strokeWidth="7" strokeLinecap="round" />
      ) : (
        <g>
          <path d="M168 250q32 8 64 0c-2 24-15 36-32 36s-30-12-32-36z" fill="#7c2a23" />
          <path d="M172 252q28 6 56 0l-3 10q-25 6-50 0z" fill="#fff" />
        </g>
      )}
      <FrontHair look={look} />
      {look.glasses && (
        <g fill="#fff" fillOpacity="0.2" stroke={INK} strokeWidth="6">
          <circle cx="166" cy="211" r="25" />
          <circle cx="234" cy="211" r="25" />
          <path d="M191 207q9-7 18 0" fill="none" />
        </g>
      )}
      {look.earrings && (
        <g fill="none" stroke="#f3b72f" strokeWidth="5">
          <circle cx="122" cy="238" r="9" />
          <circle cx="278" cy="238" r="9" />
        </g>
      )}
      {look.headphones && (
        <g>
          <path d="M126 352c10 40 138 40 148 0" fill="none" stroke="#fff" strokeWidth="15" strokeLinecap="round" />
          <rect x="102" y="312" width="38" height="62" rx="18" fill="#fff" />
          <rect x="260" y="312" width="38" height="62" rx="18" fill="#fff" />
          <rect x="128" y="320" width="14" height="46" rx="7" fill="#cfdedc" />
          <rect x="258" y="320" width="14" height="46" rx="7" fill="#cfdedc" />
        </g>
      )}
    </svg>
  );
}

function Backdrop() {
  return (
    <g fill="#fff">
      <path d="M-20 300C-30 160 60 60 180 70s240 40 250 180-60 220-220 220S-10 440-20 300z" opacity="0.38" />
      <circle cx="46" cy="70" r="12" opacity="0.7" />
      <circle cx="352" cy="58" r="7" opacity="0.7" />
      <path d="M338 128l18-16 18 16v18h-36z" opacity="0.55" />
    </g>
  );
}

function BackHair({ look }: { look: HomieLook }) {
  if (look.hair === "long")
    return <path d="M96 372C76 220 96 74 200 74s124 146 104 298c-22 22-56 14-62-12h-84c-6 26-40 34-62 12z" fill={look.hairColor} />;
  if (look.hair === "bob")
    return <path d="M98 282C82 160 112 74 200 74s118 86 102 208c-12 22-44 20-54 4H152c-10 16-42 18-54-4z" fill={look.hairColor} />;
  if (look.hair === "bun") return <circle cx="200" cy="70" r="36" fill={look.hairColor} />;
  return null;
}

function FrontHair({ look }: { look: HomieLook }) {
  const fill = look.hairColor;
  switch (look.hair) {
    case "short":
      return (
        <path d="M116 206c-14-70 12-122 74-124 22-18 78-8 90 24 18 22 14 62 4 100-4-26-10-40-22-52-34 6-74 2-98-18-22 16-40 34-48 70z" fill={fill} />
      );
    case "curly":
      return (
        <g fill={fill}>
          {[[120, 178, 20], [122, 146, 25], [144, 114, 29], [178, 94, 31], [216, 92, 31], [250, 110, 29], [274, 142, 26], [280, 176, 20], [160, 138, 24], [198, 128, 27], [236, 134, 25]].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      );
    case "turban":
      return (
        <g>
          <path d="M106 190C86 104 136 48 200 46s114 58 94 144c-26-30-60-48-94-62-34 14-68 32-94 62z" fill={fill} />
          <g fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="5" strokeLinecap="round">
            <path d="M200 126C162 116 122 130 106 162" />
            <path d="M200 126c-26-24-62-26-86-6" />
            <path d="M200 126c38-10 78 4 94 36" />
            <path d="M200 126c26-24 62-26 86-6" />
            <path d="M200 126c-6-30-24-48-46-58M200 126c6-30 24-48 46-58" />
          </g>
        </g>
      );
    default: // long, bun and bob share a centre part
      return <path d="M116 212c-10-74 22-124 84-124s94 50 84 124c-8-38-40-58-76-88-32 32-82 46-92 88z" fill={fill} />;
  }
}

export function Avatar({ look, name, size = 48, className = "" }: { look: HomieLook; name?: string; size?: number; className?: string }) {
  return (
    <span
      role={name ? "img" : undefined}
      aria-label={name}
      className={`inline-block shrink-0 overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size }}
    >
      <HomieArt look={look} crop="face" className="size-full" />
    </span>
  );
}
