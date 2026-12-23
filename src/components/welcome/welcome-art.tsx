import Image from "next/image";
import { StickerChip } from "@/components/ui/chips";
import { cn } from "@/lib/cn";
import friends from "../../../designs/01-welcome/assets/characters-welcome.png";
import { Tower, Tree, Wave } from "./shapes";

// Spots are measured from the artwork on phones and tablets, and from the blob from lg.
const CHIPS = [
  { icon: "chai", label: "Chai lover", tilt: "-rotate-6", spot: "top-[-30px] left-[37%] md:top-0 md:left-[42%] lg:top-[-1%] lg:left-[47%]", delay: "0s" },
  { icon: "gamepad", label: "Gamer", tilt: "-rotate-6 max-md:origin-left", spot: "top-[-4%] left-[calc(50%-50cqw+12px)] [@media(max-height:600px)]:top-[12%] md:left-[2%] lg:top-[23%] lg:left-[4%]", delay: "-2s" },
  { icon: "sparkles", label: "Clean space", tilt: "rotate-6 origin-right", spot: "top-[60%] [@media(max-height:600px)]:top-[42%] right-[calc(50%-50cqw+12px)] md:right-[3%] lg:top-[47%] lg:right-[-3%]", delay: "-4s" },
] as const;

// Phones and tablets: as wide as the screen, but always leaving room above for the chips.
const ART = "absolute bottom-0 left-1/2 aspect-[5/3] h-[min(calc(100cqh-24px),63cqw)] -translate-x-1/2 sm:h-[min(calc(100cqh-24px),60cqw)]";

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
          <div className={cn(ART, "overflow-hidden lg:bottom-[3%] lg:h-auto lg:w-[90%]")} style={{ borderRadius: "0 6% 6% 0 / 0 50% 50% 0" }}>
            <Image src={friends} alt="Three friends laughing together" fill priority sizes="(min-width: 1920px) 800px, (min-width: 1024px) 48vw, (min-width: 768px) 672px, (min-width: 640px) 512px, 105vw" className="object-contain object-bottom" />
          </div>
        </div>
        <div className={cn(ART, "lg:inset-0 lg:aspect-auto lg:h-auto lg:translate-x-0")}>
          {CHIPS.map(({ icon, label, tilt, spot, delay }) => (
            <div key={label} className={cn("absolute animate-float [@media(min-width:640px)_and_(max-width:1023px)_and_(max-height:600px)]:hidden", spot)} style={{ animationDelay: delay }}>
              <div className={cn("max-md:scale-75 lg:max-xl:scale-80", tilt)}><StickerChip icon={icon} label={label} size="lg" /></div>
            </div>
          ))}
        </div>
      </div>
      <Wave className="absolute inset-x-0 -bottom-px h-8 w-full lg:hidden" />
    </div>
  );
}
