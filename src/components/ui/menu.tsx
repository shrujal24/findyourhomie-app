import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function MenuGroup({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-line overflow-hidden rounded-card bg-surface shadow-card">{children}</div>;
}

type MenuRowProps = { icon: ReactNode; title: string; note?: string; badge?: number; badgeLabel?: string; /** Tone for something that can't be undone. */ danger?: boolean } & ({ href: string; onClick?: () => void } | { href?: undefined; onClick: () => void });

export function MenuRow({ icon, title, note, badge = 0, badgeLabel, danger, href, onClick }: MenuRowProps) {
  const look = "flex min-h-16 w-full items-center gap-4 px-4 py-2 text-left transition hover:bg-surface-soft active:bg-surface-soft focus-visible:-outline-offset-3";
  const inside = (
    <>
      <span className={danger ? "grid size-10 shrink-0 place-items-center rounded-control bg-surface-soft text-danger" : "grid size-10 shrink-0 place-items-center rounded-control bg-surface-soft text-ink"}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        {note && <span className="block truncate text-small text-ink-soft">{note}</span>}
      </span>
      {badge > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-accent-fill px-2 text-small font-bold text-on-accent">{badge}<span className="sr-only"> {badgeLabel}</span></span>}
      <ChevronRight size={20} className="shrink-0 text-ink-soft" aria-hidden="true" />
    </>
  );
  // A row that opens a page is a real link, so it loads ahead and works like one.
  return href ? <Link href={href} onClick={onClick} className={look}>{inside}</Link> : <button type="button" onClick={onClick} className={look}>{inside}</button>;
}
