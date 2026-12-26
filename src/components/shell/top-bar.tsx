import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import { NoticeBell } from "./notice-bell";

/** Page header. A `search` sits small beside the title. While it is in use on a phone it takes the title's place. Phones show the logo mark, which leads to Homies; the sidebar already has it on desktop. A page inside a tab shows the way `back` instead, and every other one ends with the bell. */
export function TopBar({ title, back, search, children }: { title: string; back?: { href: string; label: string }; search?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative z-20 shrink-0 px-(--gutter) pt-[calc(env(safe-area-inset-top)+10px)] pb-2 lg:pt-6">
      <div className="group flex min-h-11 items-center gap-2">
        {back
          ? <Link href={back.href} aria-label={`Back to ${back.label}`} className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-surface-soft active:scale-90"><ArrowLeft size={24} aria-hidden="true" /></Link>
          : <Link href="/homies" aria-label="findyourhomie home" className="-m-1 grid size-11 shrink-0 place-items-center rounded-full transition duration-fast active:scale-90 max-xs:hidden lg:hidden"><LogoMark size={36} /></Link>}
        <h1 className={cn("min-w-0 flex-1 truncate text-heading font-semibold lg:text-display", Boolean(search) && "max-lg:flex-none max-xs:sr-only max-lg:group-has-[input:focus]:sr-only max-lg:group-has-[input:not(:placeholder-shown)]:sr-only")}>{title}</h1>
        {search && <div className="flex min-w-0 flex-1 justify-end md:max-lg:ml-auto md:max-lg:max-w-88 lg:max-w-88">{search}</div>}
        {children}
        {!back && <NoticeBell />}
      </div>
    </header>
  );
}
