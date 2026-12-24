"use client";

import { Camera } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { Step, type StepProps } from "./step";

type Props = Pick<StepProps, "onBack" | "onSkip" | "onContinue" | "saving" | "problem"> & {
  /** The picture to show, or null for none. */
  src: string | null;
  /** While a chosen photo is being made ready. */
  preparing: boolean;
  /** Why a chosen file couldn't be used. */
  trouble?: string;
  onPick: (file: File) => void;
  onRemove: () => void;
};

/** One optional photo. The phone's own chooser offers the camera and the photo library. */
export function PhotoQuestion({ src, preparing, trouble, onPick, onRemove, ...step }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const busy = preparing || step.saving;
  const choose = () => { if (!busy) input.current?.click(); };
  return (
    <Step title="Add a photo" hint="Optional. You can change it later." progress={82} {...step}>
      {() => (
        <div className="flex flex-col items-center pt-4">
          <input
            ref={input} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Photo file" tabIndex={-1} className="hidden"
            // Cleared each time, so choosing the same photo again still counts.
            onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) onPick(file); }}
          />
          <button
            type="button" onClick={choose} aria-label={src ? "Change photo" : "Choose a photo"}
            className={cn("grid size-48 place-items-center overflow-hidden rounded-full border-2 text-primary transition duration-fast active:scale-[0.98]", src ? "border-surface bg-surface-soft shadow-card" : "border-dashed border-primary bg-surface-soft", preparing && "animate-pulse")}
          >
            {src ? (
              // Straight from the person's own device or account, so there is nothing for Next to resize.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt="Your photo" width={192} height={192} className="size-full object-cover object-[50%_40%]" />
            ) : (
              <Camera size={52} strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
          <div className="mt-6 flex flex-col items-center gap-1">
            <Button variant="secondary" loading={preparing} onClick={choose}>{src ? "Change photo" : "Choose a photo"}</Button>
            {/* Keeps its place while hidden, so nothing moves when a photo arrives. */}
            <Button variant="ghost" className={cn(!src && "invisible")} onClick={() => { if (!busy) onRemove(); }}>Remove</Button>
          </div>
          <p role="alert" className="min-h-6 text-center text-small text-danger">{trouble}</p>
        </div>
      )}
    </Step>
  );
}
