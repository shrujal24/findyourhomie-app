import { useId } from "react";
import type { HomieLook } from "@/lib/types";

const INK = "#2b1d1a";

/** Half-width, jaw width, jaw height, chin width and chin height for each face. */
const FACES = {
  oval: [62, 57, 250, 20, 276],
  round: [68, 71, 248, 27, 268],
  square: [64, 67, 263, 35, 273],
  long: [58, 55, 264, 20, 288],
  heart: [66, 47, 246, 13, 277],
} as const;

/** card is wide, so the whole head fits in a swipe card. */
const VIEWS = { bust: "0 0 400 440", face: "88 52 224 236", card: "-60 36 520 268" };

function facePath(shape: HomieLook["face"]) {
  const [w, jaw, jawY, chin, chinY] = FACES[shape];
  const c = 200;
  return `M${c - w} 168C${c - w} 118 ${c - w * 0.6} 98 ${c} 98S${c + w} 118 ${c + w} 168C${c + w} 205 ${c + jaw} ${jawY} ${c + chin} ${chinY - 6}Q${c} ${chinY + 4} ${c - chin} ${chinY - 6}C${c - jaw} ${jawY} ${c - w} 205 ${c - w} 168z`;
}

/**
 * Illustrated fallback for people without a photo. Face shape, expression, hair,
 * skin tone, clothes and head turn all vary, so two people never look the same.
 */
export function HomieArt({ look, crop = "bust", className }: { look: HomieLook; crop?: "bust" | "face" | "card"; className?: string }) {
  const id = useId();
  const face = facePath(look.face);
  const w = FACES[look.face][0];
  const turn = look.turn ?? 0;
  // Hair is drawn for the oval face, then stretched to fit the others.
  const fit = `translate(200 0) scale(${w / 62} 1) translate(-200 0)`;

  return (
    <svg
      viewBox={VIEWS[crop]}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      style={{ background: look.backdrop }}
    >
      <defs><clipPath id={id}><path d={face} /></clipPath></defs>
      <circle cx="200" cy="230" r="172" fill="#fff" opacity="0.32" />
      <g transform={fit}><BackHair look={look} /></g>
      <path d="M173 246h54v86c-10 22-44 22-54 0z" fill={look.skin} />
      <path d="M173 268c16 22 38 22 54 0v24c-16 18-38 16-54 0z" fill="#3a1a10" opacity="0.2" />
      <Clothes look={look} />
      <ellipse cx={200 - w - 1 + turn / 3} cy="196" rx="10" ry="15" fill={look.skin} />
      <ellipse cx={200 + w + 1 + turn / 3} cy="196" rx="10" ry="15" fill={look.skin} />
      <path d={face} fill={look.skin} />
      <g clipPath={`url(#${id})`}>
        <path d={turn < 0 ? "M252 90q-14 110-40 200h80V90z" : "M148 90q14 110 40 200h-80V90z"} fill="#3a1a10" opacity="0.07" />
        <circle cx={160 + turn} cy="222" r="15" fill="#f0503f" opacity="0.13" />
        <circle cx={240 + turn} cy="222" r="15" fill="#f0503f" opacity="0.13" />
        {look.beard && (
          <path
            d="M126 196c10 12 22 30 40 32 14-9 54-9 68 0 18-2 30-20 40-32v104H126z"
            fill={look.beard === "stubble" ? INK : look.hair === "turban" ? INK : look.hairColor}
            opacity={look.beard === "stubble" ? 0.2 : 1}
          />
        )}
      </g>
      <g transform={`translate(${200 + turn} 0)`}><Features look={look} /></g>
      <g transform={fit}><FrontHair look={look} /></g>
      {look.earrings && <g fill="#efb43a"><circle cx={200 - w - 2} cy="215" r="4.5" /><circle cx={200 + w + 2} cy="215" r="4.5" /></g>}
    </svg>
  );
}

function Features({ look }: { look: HomieLook }) {
  const laughing = look.expression === "laugh";
  const lift = look.expression === "smirk" ? -5 : 0;
  const lip = look.beard === "full" ? "#d98f7c" : "#a5483d";
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M-42 172q14-9 29-3M13 ${169 + lift}q15-6 29 ${3 - lift / 2}`} stroke={INK} strokeWidth={look.softBrows ? 3.6 : 5.6} opacity="0.88" />
      {laughing ? (
        <path d="M-39 193q11-10 23 0M16 193q12-10 23 0" stroke={INK} strokeWidth="4.2" />
      ) : (
        [-27, 27].map((x) => (
          <g key={x} transform={`translate(${x} 191)`}>
            <path d="M-12 1Q0-9 12 0 1 8-12 1z" fill="#fff" />
            <circle cx={(look.turn ?? 0) / 5} cy="-.5" r="5.4" fill="#3b2219" />
            <circle cx={(look.turn ?? 0) / 5 + 1.8} cy="-2.4" r="1.5" fill="#fff" />
            <path d="M-13 1Q0-11 13-1" stroke={INK} strokeWidth="3.2" />
          </g>
        ))
      )}
      <path d={`M${(look.turn ?? 0) / 2 + 2} 196q8 18 3 23-6 4-13 1`} stroke="#3a1a10" strokeOpacity="0.32" strokeWidth="3.4" />
      <Mouth expression={look.expression} lip={lip} />
      {look.glasses && (
        <g stroke={look.glasses} strokeWidth="4.2" fill="#fff" fillOpacity="0.12">
          <rect x="-48" y="174" width="41" height="35" rx="15" />
          <rect x="7" y="174" width="41" height="35" rx="15" />
          <path d="M-7 188q7-5 14 0" />
        </g>
      )}
    </g>
  );
}

function Mouth({ expression, lip }: { expression: HomieLook["expression"]; lip: string }) {
  switch (expression) {
    case "laugh":
      return <g><path d="M-22 236q22 6 44 0-3 25-22 25t-22-25z" fill="#742b26" /><path d="M-19 238q19 5 38 0l-2 7q-17 4-34 0z" fill="#fff" /></g>;
    case "grin":
      return <path d="M-22 238q22 7 44-1-7 17-22 17t-22-16z" fill="#fff" stroke={lip} strokeWidth="3" />;
    case "smirk":
      return <path d="M-15 245q18 8 32-6" stroke={lip} strokeWidth="4.4" />;
    case "calm":
      return <path d="M-14 243q14 7 28 0" stroke={lip} strokeWidth="4.6" />;
    default:
      return <path d="M-20 240q20 17 40 0" stroke={lip} strokeWidth="4.6" />;
  }
}

function Clothes({ look }: { look: HomieLook }) {
  const body = "M36 462c2-86 58-120 126-136 18 24 58 24 76 0 68 16 124 50 126 136z";
  switch (look.outfit) {
    case "collar":
      return <g><path d={body} fill={look.top} /><path d="m162 324-20 12 34 40 24-28 24 28 34-40-20-12c-18 24-58 24-76 0z" fill="#fff" opacity="0.88" /><path d="M200 352v100" stroke="#000" strokeOpacity="0.14" strokeWidth="4" /></g>;
    case "kurta":
      return <g><path d={body} fill={look.top} /><path d="M160 325c18 26 62 26 80 0l8 4c-10 20-26 28-40 30v66h-16v-66c-14-2-30-10-40-30z" fill="#fff" opacity="0.5" /><circle cx="200" cy="380" r="3.500" fill="#efb43a" /><circle cx="200" cy="402" r="3.500" fill="#efb43a" /></g>;
    case "hoodie":
      return <g><path d="M126 334c20-32 128-32 148 0 0 34-148 34-148 0z" fill={look.top} /><path d="M126 334c20-32 128-32 148 0 0 34-148 34-148 0z" fill="#000" opacity="0.18" /><path d="M173 300h54v32c-10 20-44 20-54 0z" fill={look.skin} /><path d="M36 462c2-82 48-112 100-128 26 34 102 34 128 0 52 16 98 46 100 128z" fill={look.top} /><path d="M178 362v40M222 362v40" stroke="#fff" strokeOpacity="0.8" strokeWidth="4" strokeLinecap="round" /></g>;
    default:
      return <g><path d={body} fill={look.top} /><path d="M162 326c18 24 58 24 76 0l9 3c-14 32-80 32-94 0z" fill="#000" opacity="0.14" /></g>;
  }
}

function BackHair({ look }: { look: HomieLook }) {
  const fill = look.hairColor;
  switch (look.hair) {
    case "long":
      return <path d="M118 346c-14-116-2-268 82-268s96 152 82 268c-14 14-34 8-42-14h-80c-8 22-28 28-42 14z" fill={fill} />;
    case "wavy":
      return <path d="M112 306c-16-26 6-46-4-76-8-60 14-152 92-152s100 92 92 152c-10 30 12 50-4 76-12 22-36 14-44-8h-88c-8 22-32 30-44 8z" fill={fill} />;
    case "bob":
      return <path d="M118 256C108 154 124 78 200 78s92 76 82 178c-8 18-32 18-42 4h-80c-10 14-34 14-42-4z" fill={fill} />;
    case "bun":
      return <circle cx="204" cy="66" r="28" fill={fill} />;
    case "braid":
      return <path d="M124 230C114 140 130 78 200 78s86 62 76 152l-20 24H144z" fill={fill} />;
    case "hijab":
      return <path d="M112 214c-8-96 32-146 88-146s96 50 88 146c0 56 18 104 44 138H68c26-34 44-82 44-138z" fill={fill} />;
    default:
      return null;
  }
}

function FrontHair({ look }: { look: HomieLook }) {
  const fill = look.hairColor;
  const shine = <path d="M160 108c12-12 28-16 44-14" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="7" strokeLinecap="round" />;
  switch (look.hair) {
    case "short":
      return <g><path d="M133 182c-10-70 22-108 78-108 48 0 68 42 56 108-5-20-11-34-21-44-32 4-62-4-78-20-14 14-30 34-35 64z" fill={fill} />{shine}</g>;
    case "fade":
      return (
        <g>
          <path d="M136 186c-8-52 6-88 30-96h72c22 10 34 44 26 96-3-26-10-44-20-56h-88c-10 12-17 30-20 56z" fill={fill} opacity="0.5" />
          <path d="M144 134c-4-40 24-66 62-66 40 0 58 30 50 66-12-12-22-14-30-14-22 4-46 2-58-2-10 2-18 8-24 16z" fill={fill} />{shine}
        </g>
      );
    case "curly":
      return (
        <g fill={fill}>
          {[[136, 166, 15], [134, 142, 19], [148, 116, 22], [174, 96, 24], [204, 90, 25], [234, 98, 23], [256, 120, 21], [266, 146, 18], [264, 168, 14], [164, 126, 17], [194, 116, 20], [224, 118, 19], [244, 132, 15]].map(([cx, cy, r]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r} />)}
        </g>
      );
    case "bun":
      return <g><path d="M136 176c-8-60 20-92 64-92s72 32 64 92c-8-36-32-58-64-60-32 2-56 24-64 60z" fill={fill} />{shine}</g>;
    case "wavy": // swept to one side
      return <g><path d="M132 206c-12-76 14-124 74-124 46 0 72 40 62 112-4-26-16-40-34-50-34-2-54-14-64-30-6 36-28 50-38 92z" fill={fill} />{shine}</g>;
    case "braid":
      return (
        <g fill={fill}>
          <path d="M134 194c-10-70 20-112 68-112 46 0 74 42 64 112-6-34-28-56-52-84-26 26-70 44-80 84z" />
          {[[262, 236, 17], [268, 262, 17], [270, 288, 16], [268, 313, 15], [264, 336, 13]].map(([cx, cy, r]) => <ellipse key={cy} cx={cx} cy={cy} rx={r} ry="16" stroke="#000" strokeOpacity="0.16" strokeWidth="3" />)}
          <path d="M254 350h20l-5 26h-10z" /><rect x="253" y="346" width="22" height="8" rx="4" fill="#ff6b5b" />
        </g>
      );
    case "turban":
      return (
        <g>
          <path d="M126 178C104 100 146 48 202 46s104 56 76 132c-20-34-46-54-76-66-30 12-56 32-76 66z" fill={fill} />
          <path d="M202 112c-34-6-66 6-78 34M202 112c-24-20-56-22-76-2M202 112c-14-24-32-38-54-42M202 112c34-8 64 4 78 34M202 112c24-20 54-20 74 0M202 112c12-26 30-40 50-42" fill="none" stroke="#000" strokeOpacity="0.17" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "hijab":
      return (
        <g>
          <path fillRule="evenodd" d="M116 214c-8-96 30-142 84-142s92 46 84 142c-2 62-30 98-84 98s-82-36-84-98zm84-108c-36 0-55 28-55 74s22 94 55 94 55-48 55-94-19-74-55-74z" fill={fill} />
          <path d="M140 262c18 40 84 44 116 6 10 44-14 84-70 92-32-24-48-60-46-98z" fill={fill} />
          <path d="M146 270c20 36 78 40 108 6M150 296c18 22 46 28 72 18" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    default: // long and bob share a centre part
      return <g><path d="M134 196c-10-72 20-114 68-114s74 42 64 114c-6-38-32-58-62-88-20 30-58 46-70 88z" fill={fill} />{shine}</g>;
  }
}
