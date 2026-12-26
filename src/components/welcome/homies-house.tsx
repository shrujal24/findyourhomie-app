import { ChefHat, Coffee, KeyRound, MessageCircleHeart, Music, Sparkles } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import homies from "../../../designs/01-welcome/assets/homies-photo.webp";
import { Tower, Tree } from "./shapes";

// Things homies share, drawn around the house.
const DOODLES = [
  { icon: Coffee, spot: "top-[2%] left-[7%] -rotate-12" },
  { icon: KeyRound, spot: "top-[0%] right-[9%] rotate-12" },
  { icon: MessageCircleHeart, spot: "top-[25%] left-[0%] rotate-6" },
  { icon: Music, spot: "top-[23%] right-[-1%] -rotate-6" },
  { icon: ChefHat, spot: "hidden lg:block top-[-14%] left-[26%] -rotate-6" },
  { icon: Sparkles, spot: "hidden lg:block top-[-12%] right-[30%] rotate-6" },
];

/**
 * Housemates in a soft little house, like the one in our logo, with their heads popping out over the roof. It fills the space
 * it is given. To change the photo, swap homies-photo.webp for another cut-out: see-through background, heads near the top.
 */
export function HomiesHouse({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
    {/* Absolute, so the browser knows its height before sizing the house from it (cqh, cqw). */}
    <div className="absolute inset-0 [container-type:size]">
      <Tree className="bottom-0 left-[2%] h-[min(86cqh,70cqw)] text-surface/35" />
      <Tower className="right-[2%] bottom-0 h-[min(100cqh,84cqw)] text-surface/35" />
      <div className="absolute bottom-0 left-1/2 aspect-[400/290] w-[min(90cqw,134cqh,42rem)] -translate-x-1/2">
        {DOODLES.map(({ icon: Icon, spot }) => <Icon key={spot} aria-hidden="true" strokeWidth={1.6} className={cn("absolute size-[9%] text-surface", spot)} />)}
        <svg viewBox="0 0 400 290" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          <path fill="var(--mint)" stroke="var(--surface)" strokeWidth="7" strokeLinejoin="round" d="M176 58Q200 38 224 58L374 158Q390 170 390 190V244Q390 280 354 280H46Q10 280 10 244V190Q10 170 26 158Z" />
        </svg>
        {/* The walls hold them in at the sides and the floor. The roof doesn't. */}
        <div className="absolute inset-x-[3.4%] top-0 bottom-[4.6%] overflow-hidden rounded-b-[8cqw]"> {/* design-ok: follows the drawn house */}
          <Image src={homies} alt="Five housemates laughing together on a sofa" priority sizes="(min-width: 1024px) 48vw, 92vw" className="absolute bottom-0 left-0 h-auto w-full" />
        </div>
      </div>
    </div>
    </div>
  );
}
