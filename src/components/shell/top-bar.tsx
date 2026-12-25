import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";

/** Page header. Phones show the logo mark; the sidebar already has it on desktop. A page inside a tab shows the way `back` instead. */
export function TopBar({ title, back, children }: { title: string; back?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <header className="shrink-0 px-(--gutter) pt-[calc(env(safe-area-inset-top)+10px)] pb-2 lg:pt-6">
      <div className="flex min-h-12 items-center gap-2">
        {back
          ? <Link href={back.href} aria-label={`Back to ${back.label}`} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-surface-soft active:scale-90"><ArrowLeft size={24} aria-hidden="true" /></Link>
          : <span className="shrink-0 max-xs:hidden lg:hidden"><LogoMark size={36} /></span>}
        <h1 className="min-w-0 flex-1 truncate text-heading font-semibold lg:text-display">{title}</h1>
        {children}
      </div>
    </header>
  );
}
