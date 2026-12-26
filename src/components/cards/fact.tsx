import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Fact({ icon, onPhoto = false, shrinks = false, children }: { icon: ReactNode; onPhoto?: boolean; /** Cut short first when a single line runs out of space. */ shrinks?: boolean; children: ReactNode }) {
  return (
    <li className={cn("inline-flex items-center gap-1 text-small whitespace-nowrap", shrinks ? "min-w-0" : "shrink-0")}>
      <span className={onPhoto ? undefined : "text-primary"} aria-hidden="true">{icon}</span>
      {shrinks ? <span className="truncate">{children}</span> : children}
    </li>
  );
}
