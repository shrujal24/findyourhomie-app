import { Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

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
      <Skeleton className="h-[41%] rounded-panel" />
      <div className="flex-1 space-y-4 p-3">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <div className="flex gap-2"><Skeleton className="h-8 w-24 rounded-full" /><Skeleton className="h-8 w-28 rounded-full" /></div>
        <Skeleton className="h-8 w-3/4 rounded-full" />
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
