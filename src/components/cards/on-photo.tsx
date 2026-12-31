import type { ReactNode } from "react";
import { HomieArt } from "@/components/brand/homie-art";
import { Nobody } from "@/components/ui/nobody";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import type { Homie } from "@/lib/types";

/** Someone's photo across its frame with its sides never cut off, and white words along the bottom over a soft black fade. */
export function OnPhoto({ homie, sizes, priority, className, children }: { homie: Homie; sizes: string; priority?: boolean; className?: string; children: ReactNode }) {
  return (
    <>
      <div className="absolute inset-0"><Photo fullWidth photo={homie.photo} alt={`${homie.name}'s photo`} sizes={sizes} priority={priority} className="size-full" fallback={homie.look ? <HomieArt look={homie.look} className="size-full" /> : <Nobody name={homie.name} high />} /></div>
      <div className={cn("photo-veil absolute inset-x-0 bottom-0 text-surface", className)}>{children}</div>
    </>
  );
}
