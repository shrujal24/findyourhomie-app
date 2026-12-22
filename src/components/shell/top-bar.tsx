import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";

/** Page header. Phones show the logo mark; the sidebar already has it on desktop. */
export function TopBar({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="shrink-0 px-(--gutter) pt-[calc(env(safe-area-inset-top)+10px)] pb-2 lg:pt-6">
      <div className="flex min-h-12 items-center gap-2.5">
        <span className="shrink-0 max-[359px]:hidden lg:hidden"><LogoMark size={36} /></span>
        <h1 className="min-w-0 flex-1 truncate text-2xl font-semibold lg:text-3xl">{title}</h1>
        {children}
      </div>
    </header>
  );
}
