"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { HomieArt } from "@/components/brand/homie-art";
import { Nobody } from "@/components/ui/nobody";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { shadeForDrawing, shadeOf } from "@/lib/photo-shade";
import type { Homie } from "@/lib/types";

/**
 * Someone's photo filling its frame, with words along the bottom. The layer behind the words takes its colour from the
 * bottom of that photo. Until it has loaded, and for someone without one, the layer is our deep teal.
 */
export function OnPhoto({ homie, sizes, priority, drawing = "bust", className, children }: { homie: Homie; sizes: string; priority?: boolean; drawing?: "bust" | "card"; className?: string; children: ReactNode }) {
  const [seen, setSeen] = useState<{ src: string; shade: string } | null>(null);
  const { photo, look } = homie;
  const shade = photo ? (seen?.src === photo.src ? seen.shade : null) : look ? shadeForDrawing(look) : null;
  return (
    <>
      <div className="absolute inset-0"><Photo
        photo={photo} alt={`${homie.name}'s photo`} sizes={sizes} priority={priority} className="size-full"
        fallback={look ? <HomieArt look={look} crop={drawing} className="size-full" /> : <Nobody high />}
        onReady={(img) => { const found = photo && shadeOf(img); if (found) setSeen({ src: photo.src, shade: found }); }}
      /></div>
      <div style={shade ? ({ "--shade": shade } as CSSProperties) : undefined} className={cn("photo-veil absolute inset-x-0 bottom-0 text-surface", className)}>{children}</div>
    </>
  );
}
