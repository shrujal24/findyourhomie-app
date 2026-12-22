import type { ReactNode } from "react";
import { HomieArt } from "@/components/brand/homie-art";
import { cn } from "@/lib/cn";
import type { HomieLook } from "@/lib/types";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-shimmer rounded-control bg-[linear-gradient(100deg,var(--line)_35%,color-mix(in_srgb,var(--line)_45%,var(--surface))_50%,var(--line)_65%)] bg-[length:200%_100%]", className)}
    />
  );
}

export function SwipeCardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="flex h-full flex-col rounded-card bg-surface p-3 shadow-card">
      <Skeleton className="min-h-0 flex-1 rounded-panel" />
      <div className="space-y-3 p-3">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex gap-2"><Skeleton className="h-8 w-24 rounded-full" /><Skeleton className="h-8 w-28 rounded-full" /></div>
      </div>
    </div>
  );
}

export function RoomCardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="rounded-card bg-surface p-3 shadow-card">
      <Skeleton className="aspect-[16/10] rounded-panel" />
      <div className="space-y-3 p-2 pt-4"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-1/2" /></div>
    </div>
  );
}

const DEFAULT_LOOK: HomieLook = { skin: "#c98a5e", hair: "bun", hairColor: "#2a1c18", top: "#007c7c", backdrop: "#ffd9cc" };

export function EmptyState({ title, body, action, look = DEFAULT_LOOK }: { title: string; body: string; action?: ReactNode; look?: HomieLook }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-8 text-center">
      <HomieArt look={look} className="size-36 rounded-[44%_56%_52%_48%/52%_46%_54%_48%]" />
      <h2 className="mt-5 text-2xl font-semibold">{title}</h2>
      <p className="mt-2 mb-5 text-ink-soft">{body}</p>
      {action}
    </div>
  );
}
