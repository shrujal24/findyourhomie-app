import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import { NoticeBell } from "./notice-bell";

/** Page header. With a `search`, phones show that in place of the title, which the tab bar already gives. Phones show the logo mark; the sidebar already has it on desktop. A page inside a tab shows the way `back` instead, and every other one ends with the bell. */
export function TopBar({ title, back, search, children }: { title: string; back?: { href: string; label: string }; search?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative z-20 shrink-0 px-(--gutter) pt-[calc(env(safe-area-inset-top)+10px)] pb-2 lg:pt-6">
      <div className="flex min-h-12 items-center gap-2">
        {back
          ? <Link href={back.href} aria-label={`Back to ${back.label}`} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-surface-soft active:scale-90"><ArrowLeft size={24} aria-hidden="true" /></Link>
          : <span className="shrink-0 max-xs:hidden lg:hidden"><LogoMark size={36} /></span>}
        <h1 className={cn("min-w-0 flex-1 truncate text-heading font-semibold lg:text-display", Boolean(search) && "max-lg:sr-only")}>{title}</h1>
        {search && <div className="flex min-w-0 flex-1 lg:max-w-112">{search}</div>}
        {children}
        {!back && <NoticeBell />}
      </div>
    </header>
  );
}
