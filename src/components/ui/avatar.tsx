import { HomieArt } from "@/components/brand/homie-art";
import { cn } from "@/lib/cn";
import type { Homie } from "@/lib/types";
import { Nobody } from "./nobody";
import { Photo } from "./photo";

type Person = Pick<Homie, "name" | "photo" | "look">;

/** Round picture: the photo if there is one. If not, a sample person's drawing, or a real one's first letter. */
export function Avatar({ person, size = 48, className }: { person: Person; size?: number; className?: string }) {
  return (
    <span className={cn("inline-block shrink-0 overflow-hidden rounded-full", className)} style={{ width: size, height: size }}>
      <Photo alwaysFill photo={person.photo} alt="" sizes={`${size}px`} className="size-full" fallback={person.look ? <HomieArt look={person.look} crop="face" className="size-full" /> : <Nobody name={person.name} />} />
    </span>
  );
}
