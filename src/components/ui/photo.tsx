"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { PhotoSource } from "@/lib/types";

type PhotoProps = {
  photo?: PhotoSource;
  alt: string;
  /** Shown when there is no photo, or when it fails to load. */
  fallback: ReactNode;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Small thumbnails always fill, because letterboxing is unreadable at that size. */
  alwaysFill?: boolean;
  /** Never cuts the sides off: the photo is as wide as its frame, from the top. A wide one fades to black below. */
  fullWidth?: boolean;
};

// Every normal camera shape (up to 9:16 or 16:9 and a bit) is cropped to fill.
const TALLEST = 0.5;
const WIDEST = 2.4;

/**
 * Fits any photo into any frame. Most photos fill the frame, cropped around their focus
 * point. Very tall or very wide ones (panoramas, long screenshots) would lose too much,
 * so those are shown whole on a blurred copy of themselves.
 */
export function Photo({ photo, alt, fallback, sizes, className, priority, alwaysFill = false, fullWidth = false }: PhotoProps) {
  const [state, setState] = useState<{ src?: string; status: "ready" | "failed"; whole: boolean } | null>(null);
  // Only trust the result if it belongs to the photo showing now.
  const current = state?.src === photo?.src ? state : null;

  if (!photo || current?.status === "failed") return <div className={cn("overflow-hidden", className)}>{fallback}</div>;

  const whole = !alwaysFill && !fullWidth && (current?.whole ?? false);
  return (
    <div className={cn("relative overflow-hidden bg-line", !current && !priority ? "animate-pulse" : fullWidth && "photo-under", className)}>
      {whole && <Image unoptimized={photo.direct} src={photo.src} alt="" fill sizes="64px" className="scale-125 object-cover blur-xl" draggable={false} />}
      <Image
        key={photo.src}
        unoptimized={photo.direct}
        src={photo.src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
        style={{ objectPosition: photo.focus ?? "50% 40%" }}
        className={cn("transition-opacity duration-base", fullWidth && "photo-wide", whole ? "object-contain" : "object-cover", /* The main photo shows as it arrives. It doesn't wait for the app's code. */ current || priority ? "opacity-100" : "opacity-0")}
        onLoad={(e) => {
          const img = e.currentTarget;
          const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
          setState({ src: photo.src, status: "ready", whole: ratio < TALLEST || ratio > WIDEST });
        }}
        onError={() => setState({ src: photo.src, status: "failed", whole: false })}
      />
    </div>
  );
}
