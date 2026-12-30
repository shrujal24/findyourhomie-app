import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { StickerChip } from "@/components/ui/chips";
import { Tower, Tree } from "@/components/welcome/shapes";
import friends from "../../../designs/01-welcome/assets/characters-welcome.png";
import { AccountSwitch } from "./account-switch";
import { Land, Sky } from "./scene";

/**
 * Around every account screen. Phones and small tablets get one column, with Toronto in the space under the
 * form. From 900px an artwork panel sits on the left, and the form starts at the same height on every
 * screen, so nothing jumps between them. The shell stays put while the screens inside it change, which is
 * what lets the switch slide.
 */
export function AccountShell({ children, base }: { children: ReactNode; base?: string }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col split:grid split:grid-cols-[5fr_6fr]">
      <div className="absolute inset-0 -z-10 split:left-[45%]"><Sky /></div>
      <ArtPanel />
      <div className="mx-auto w-full max-w-[30.5rem] px-(--gutter) pt-[calc(env(safe-area-inset-top)+16px)] pb-6 md:pt-12 split:pt-[max(32px,calc(50dvh-330px))] split:pb-12">
        <div className="mb-4 flex justify-center md:mb-6 split:absolute split:top-8 split:left-8 split:mb-0 lg:left-12">
          <Link href="/" aria-label="findyourhomie, back to welcome" className="inline-flex min-h-12 items-center rounded-full"><Logo size={40} /></Link>
        </div>
        <main>
          <AccountSwitch base={base} />
          {children}
        </main>
      </div>
      {/* Left out on very short screens, such as a phone on its side. */}
      <div className="relative min-h-32 flex-1 split:hidden [@media(max-height:600px)]:hidden"><Land /></div>
    </div>
  );
}

/** Sizes follow the panel (cqw, cqh). Hidden and not downloaded on phones and tablets. */
function ArtPanel() {
  return (
    <div aria-hidden="true" className="sticky top-0 hidden h-dvh overflow-hidden bg-surface-soft [container-type:size] split:block">
      <svg viewBox="0 0 600 600" className="absolute bottom-[-8cqw] left-[2cqw] w-[96cqw] text-sage/60">
        <path fill="currentColor" d="M34 372C-6 262 62 118 188 74c92-32 128 34 214 38 104 4 172 70 176 182 4 128-76 306-292 306S66 460 34 372Z" />
      </svg>
      <Tree className="bottom-[34cqw] left-[3cqw] h-[36cqw] text-primary/35" />
      <Tower className="right-[9cqw] bottom-[36cqw] h-[min(72cqw,calc(100cqh-36cqw-112px))] text-primary/35" />
      <div className="absolute right-0 bottom-0 aspect-[5/3] w-[101cqw] animate-lift">
        <Image src={friends} alt="" fill sizes="(min-width: 900px) 46vw, 1px" className="object-contain object-bottom" />
      </div>
      <div className="absolute bottom-[66cqw] left-[11cqw]"><StickerChip icon="chai" label="Chai lover" /></div>
      <div className="absolute right-[10cqw] bottom-[21cqw]"><StickerChip icon="sparkles" label="Clean space" /></div>
      {/* The page's own colour, over the artwork, gives the panel a hand-cut edge. */}
      <svg viewBox="0 0 80 900" preserveAspectRatio="none" className="absolute inset-y-0 -right-px h-full w-[11cqw] text-canvas">
        <path fill="currentColor" d="M80 0H34c22 120 34 210 14 330S8 540 22 660s30 160 12 240h46Z" />
      </svg>
    </div>
  );
}
