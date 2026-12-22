import Image from "next/image";
import { StickerChip } from "@/components/ui/chips";
import { cn } from "@/lib/cn";
import friends from "../../../designs/01-welcome/assets/characters-welcome.png";
import { Tower, Tree, Wave } from "./shapes";

const CHIPS = [
  { icon: "chai", label: "Chai lover", tilt: "-rotate-6", spot: "top-[-1%] left-[47%]", delay: "0s" },
  { icon: "gamepad", label: "Gamer", tilt: "-rotate-6", spot: "top-[23%] left-[4%]", delay: "-2s" },
  { icon: "sparkles", label: "Clean space", tilt: "rotate-6 origin-right", spot: "top-[47%] right-[-3%]", delay: "-4s" },
] as const;

// Phones and tablets: the skyline hugs the edges and rises from behind the friends' shoulders.
const EDGE = "bottom-[26cqw] h-[min(66cqw,calc(100cqh-26cqw+24px))] text-mint";

/**
 * The three friends in Toronto. On phones they lean on a wave at the bottom of the space that is
 * left. From lg they sit inside the sage blob, with the skyline behind and lifestyle chips around.
 * Both layouts share one picture, so it only downloads once.
 */
export function WelcomeArt() {
  return (
    <div className="relative mx-auto w-full max-w-lg flex-1 md:max-w-2xl lg:aspect-[900/650] lg:max-w-none lg:flex-none">
      {/* Absolute, so the browser knows its height before sizing the artwork from it (cqh, cqw). */}
      <div className="absolute inset-0 [container-type:size] max-sm:overflow-x-clip lg:bg-[url(/welcome/hero-blob.svg)] lg:bg-[length:100%_100%]">
        <Tree className={cn(EDGE, "-left-4 lg:top-[32%] lg:bottom-auto lg:left-[8%] lg:h-[40%] lg:text-primary/45")} />
        <Tower className={cn(EDGE, "right-0 lg:top-[-5%] lg:right-[5%] lg:bottom-auto lg:h-[64%] lg:text-primary/45")} />
        <div className="absolute inset-0 lg:[mask-image:url(/welcome/hero-blob.svg)] lg:[mask-size:100%_100%]">
          <div className="absolute bottom-0 left-1/2 aspect-[5/3] h-[min(100cqh,63cqw)] -translate-x-1/2 overflow-hidden sm:h-[min(100cqh,60cqw)] lg:bottom-[3%] lg:h-auto lg:w-[90%]" style={{ borderRadius: "0 6% 6% 0 / 0 50% 50% 0" }}>
            <Image src={friends} alt="Three friends laughing together" fill priority sizes="(min-width: 1920px) 800px, (min-width: 1024px) 48vw, (min-width: 768px) 672px, (min-width: 640px) 512px, 105vw" className="object-contain object-bottom" />
          </div>
        </div>
        {CHIPS.map(({ icon, label, tilt, spot, delay }) => (
          <div key={label} className={cn("absolute hidden animate-float lg:block", spot)} style={{ animationDelay: delay }}>
            <div className={cn("max-xl:scale-80", tilt)}><StickerChip icon={icon} label={label} size="lg" /></div>
          </div>
        ))}
      </div>
      <Wave className="absolute inset-x-0 -bottom-px h-8 w-full lg:hidden" />
    </div>
  );
}
