import type { ReactNode } from "react";

export function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1 text-[15px] whitespace-nowrap">
      <span className="text-primary" aria-hidden="true">{icon}</span>
      {children}
    </li>
  );
}
