import Image, { type StaticImageData } from "next/image";
import { Wave } from "./shapes";

// Waiting for characters-welcome.png (transparent, 2000 x 1200). When it arrives:
//   import friends from "../../../designs/01-welcome/assets/characters-welcome.png";
// and set FRIENDS to it. The space is already reserved, so nothing else moves.
const FRIENDS: StaticImageData | null = null;

export function WelcomeArt() {
  return (
    <div className="relative mx-auto flex w-full max-w-lg flex-1 flex-col lg:flex-none lg:max-w-2xl">
      <div className="relative flex-1 lg:flex-none lg:aspect-[5/3]">
        {FRIENDS ? (
          <Image src={FRIENDS} alt="Three friends laughing together" fill priority sizes="(min-width: 1024px) 672px, (min-width: 512px) 512px, 100vw" className="object-contain object-bottom" />
        ) : (
          <p className="absolute inset-0 grid place-items-center bg-surface-soft px-6 pb-6 text-center text-small text-ink-soft sm:rounded-t-card">Character artwork goes here</p>
        )}
      </div>
      <Wave className="absolute inset-x-0 -bottom-px h-8 w-full" />
    </div>
  );
}
