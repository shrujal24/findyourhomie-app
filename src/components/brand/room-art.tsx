import type { RoomLook } from "@/lib/types";

/** An illustrated room. Stands in for listing photos until uploads exist. `tall` adds wall above for swipe cards. */
export function RoomArt({ look, tall = false, className }: { look: RoomLook; tall?: boolean; className?: string }) {
  return (
    <svg viewBox={tall ? "38 -150 358 470" : "0 0 400 320"} preserveAspectRatio={tall ? "xMidYMax slice" : "xMidYMid slice"} className={className} aria-hidden="true" style={{ background: look.wall }}>
      {tall && (
        <g>
          <path d="M138 -400V-64" stroke="#064b4d" strokeWidth="4" />
          <path d="M100 -30c0-24 17-38 38-38s38 14 38 38z" fill={look.accent} />
          <circle cx="138" cy="-26" r="10" fill="#ffe08a" />
        </g>
      )}
      <rect y="236" width="400" height="84" fill={look.floor} />
      <rect y="230" width="400" height="8" fill="#fff" opacity="0.75" />
      {/* window with a little skyline */}
      <rect x="206" y="42" width="126" height="118" rx="12" fill="#fff" />
      <rect x="214" y="50" width="110" height="102" rx="6" fill="#bfe3ee" />
      <circle cx="298" cy="74" r="12" fill="#ffd977" />
      <path d="M214 152v-34h18v-16h20v26h16V92h16v36h18v-16h22v40z" fill="#7fb3b8" />
      <path d="M269 50v102M214 101h110" stroke="#fff" strokeWidth="6" />
      <path d="M194 36c14 40 12 86-6 132h26c12-44 14-92 6-132zM344 36c-14 40-12 86 6 132h-26c-12-44-14-92-6-132z" fill={look.accent} />
      <rect x="182" y="30" width="174" height="9" rx="4.5" fill="#064b4d" />
      {/* picture frames */}
      <rect x="66" y="66" width="48" height="58" rx="6" fill="#fff" />
      <path d="M74 112l14-20 10 12 6-6 4 14z" fill={look.blanket} />
      <circle cx="101" cy="82" r="5" fill={look.accent} />
      <rect x="124" y="84" width="36" height="36" rx="6" fill="#fff" />
      <circle cx="142" cy="102" r="10" fill={look.accent} opacity="0.8" />
      <ellipse cx="200" cy="296" rx="170" ry="18" fill="#fff" opacity="0.35" />
      {look.extra === "sofa" ? <Sofa look={look} /> : <Bed look={look} />}
      <Extra look={look} />
    </svg>
  );
}

function Bed({ look }: { look: RoomLook }) {
  return (
    <g>
      <rect x="44" y="158" width="22" height="122" rx="10" fill="#8a5a3c" />
      <rect x="52" y="214" width="220" height="52" rx="14" fill="#fff" />
      <rect x="62" y="190" width="66" height="36" rx="16" fill="#fff" />
      <rect x="62" y="190" width="66" height="36" rx="16" fill={look.accent} opacity="0.25" />
      <path d="M118 212c0-12 8-18 20-18h112c16 0 26 10 26 26v32H118z" fill={look.blanket} />
      <path d="M118 212c0-12 8-18 20-18h14c-10 4-12 12-12 22v36h-22z" fill="#fff" opacity="0.35" />
      <rect x="48" y="250" width="232" height="18" rx="9" fill="#a56e49" />
      <rect x="258" y="262" width="12" height="20" rx="5" fill="#8a5a3c" />
    </g>
  );
}

function Sofa({ look }: { look: RoomLook }) {
  return (
    <g>
      <rect x="52" y="168" width="216" height="74" rx="24" fill={look.blanket} />
      <rect x="40" y="198" width="44" height="66" rx="20" fill={look.blanket} />
      <rect x="236" y="198" width="44" height="66" rx="20" fill={look.blanket} />
      <rect x="70" y="214" width="180" height="42" rx="14" fill={look.blanket} />
      <rect x="70" y="214" width="180" height="42" rx="14" fill="#fff" opacity="0.22" />
      <rect x="92" y="184" width="46" height="42" rx="12" fill={look.accent} transform="rotate(-8 115 205)" />
      <path d="M62 262v18M258 262v18" stroke="#8a5a3c" strokeWidth="9" strokeLinecap="round" />
    </g>
  );
}

function Extra({ look }: { look: RoomLook }) {
  switch (look.extra) {
    case "desk":
      return (
        <g>
          <rect x="296" y="204" width="96" height="10" rx="5" fill="#8a5a3c" />
          <path d="M306 214v66M382 214v66" stroke="#8a5a3c" strokeWidth="8" strokeLinecap="round" />
          <rect x="318" y="168" width="52" height="34" rx="5" fill="#064b4d" />
          <rect x="323" y="173" width="42" height="24" rx="3" fill="#a4d4cf" />
        </g>
      );
    case "lights":
      return (
        <g>
          <path d="M-4 20q60 44 110 14t96-16" fill="none" stroke="#8a5a3c" strokeWidth="2.5" />
          {[[24, 38], [58, 48], [94, 40], [130, 24], [164, 16]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y + 5} r="6" fill="#ffc94d" />
          ))}
          <Plant />
        </g>
      );
    default:
      return <Plant />;
  }
}

function Plant() {
  return (
    <g>
      <path d="M340 238c-30-16-36-46-30-66 22 8 32 32 30 66zM344 238c-6-38 8-66 28-78 12 26 0 60-28 78zM342 238c10-24 28-34 50-32-4 22-24 34-50 32z" fill="#2f8f6b" />
      <path d="M318 236h50l-7 44h-36z" fill="#ff8a78" />
    </g>
  );
}
