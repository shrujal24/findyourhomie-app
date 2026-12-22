"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const TABS = [{ path: "/sign-up", label: "Sign up" }, { path: "/log-in", label: "Log in" }];

/** Moves between Sign up and Log in. These are links, not buttons, because each is its own page. */
export function AccountSwitch({ base = "" }: { base?: string }) {
  const here = usePathname().slice(base.length);
  const at = TABS.findIndex(({ path }) => here === path || here.startsWith(`${path}/`));
  if (at < 0) return null;
  return (
    <nav aria-label="Account" className="relative mb-8 grid grid-cols-2 rounded-full bg-sage p-1">
      <span aria-hidden="true" className={cn("glass-soft absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full shadow-sticker transition-transform duration-base", at === 1 && "translate-x-full")} />
      {TABS.map(({ path, label }, i) => (
        <Link key={path} href={base + path} aria-current={i === at ? "page" : undefined} className={cn("relative grid min-h-11 place-items-center rounded-full font-display font-semibold transition-colors", i === at ? "text-ink" : "text-ink-soft hover:text-ink")}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
