import Image from "next/image";
import friends from "../../../designs/01-welcome/assets/characters-welcome.png";
import { Skyline, Wave } from "./shapes";

/**
 * The three friends. They reach just past the edges on phones and are shown whole on larger
 * screens, where rounding the right side hides the straight edge of the picture on the red sleeve.
 */
export function WelcomeArt() {
  return (
    <div className="relative mx-auto w-full max-w-lg flex-1 lg:aspect-[5/3] lg:max-w-2xl lg:flex-none">
      {/* Absolute, so the browser knows its height before sizing the artwork from it (cqh, cqw). */}
      <div className="absolute inset-0 [container-type:size] max-sm:overflow-x-clip">
        <Skyline />
        <div className="absolute bottom-0 left-1/2 aspect-[5/3] h-[min(100cqh,63cqw)] -translate-x-1/2 overflow-hidden sm:h-[min(100cqh,60cqw)]" style={{ borderRadius: "0 6% 6% 0 / 0 50% 50% 0" }}>
          <Image src={friends} alt="Three friends laughing together" fill priority sizes="(min-width: 1024px) 552px, (min-width: 640px) 512px, 105vw" className="object-contain object-bottom" />
        </div>
      </div>
      <Wave className="absolute inset-x-0 -bottom-px h-8 w-full" />
    </div>
  );
}
