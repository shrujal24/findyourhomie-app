import { HomieArt } from "@/components/brand/homie-art";
import { cn } from "@/lib/cn";
import type { Homie } from "@/lib/types";
import { Photo } from "./photo";

type Person = Pick<Homie, "name" | "photo" | "look">;

/** Round picture: the photo if there is one, the illustration if not. */
export function Avatar({ person, size = 48, className }: { person: Person; size?: number; className?: string }) {
  return (
    <span className={cn("inline-block shrink-0 overflow-hidden rounded-full", className)} style={{ width: size, height: size }}>
      <Photo alwaysFill photo={person.photo} alt="" sizes={`${size}px`} className="size-full" fallback={<HomieArt look={person.look} crop="face" className="size-full" />} />
    </span>
  );
}
