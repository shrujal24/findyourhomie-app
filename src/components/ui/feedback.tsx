import { Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ChaiSketch } from "@/components/brand/chai-sketch";
import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-shimmer rounded-control bg-[linear-gradient(100deg,var(--line)_35%,color-mix(in_srgb,var(--line)_45%,var(--surface))_50%,var(--line)_65%)] bg-[length:200%_100%]", className)}
    />
  );
}

/** Two homies over chai while something loads. It fades in after a moment, so a quick load never flashes it. */
export function ChaiWait({ text, className }: { text: string; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cn("flex animate-wait flex-col items-center justify-center px-6 text-center", className)}>
      <ChaiSketch className="w-60 max-w-full" />
      <p className="mt-6 font-display text-title font-semibold">Chai&apos;s on.</p>
      <p className="mt-1 text-ink-soft">{text}</p>
    </div>
  );
}

/** The space a swipe card takes, with the sketch in it. */
export function SwipeCardSkeleton({ text = "Finding your people..." }: { text?: string }) {
  return <div className="h-full rounded-card bg-surface shadow-card"><ChaiWait text={text} className="h-full" /></div>;
}

export function RoomCardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="rounded-card bg-surface p-3 shadow-card">
      <Skeleton className="aspect-[16/10] rounded-panel" />
      <div className="space-y-3 p-2 pt-4"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-4 w-1/2" /></div>
    </div>
  );
}

type EmptyStateProps = {
  title: string;
  body: string;
  action?: ReactNode;
  icon?: LucideIcon;
  /** Approved character artwork, once supplied. Replaces the icon. */
  art?: ReactNode;
};

export function EmptyState({ title, body, action, icon: Icon = Users, art }: EmptyStateProps) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-4 py-8 text-center">
      {art ?? (
        <span className="grid size-20 place-items-center rounded-panel bg-surface-soft text-primary">
          <Icon size={36} strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}
      <h2 className="mt-6 text-heading font-semibold">{title}</h2>
      <p className="mt-2 mb-6 text-balance text-ink-soft">{body}</p>
      {action}
    </div>
  );
}
