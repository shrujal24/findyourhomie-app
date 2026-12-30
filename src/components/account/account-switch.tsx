"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";

const TABS = [{ path: "/sign-up", label: "Sign up" }, { path: "/log-in", label: "Log in" }];

/**
 * Moves between Sign up and Log in. These are links, not buttons, because each is its own page. The switch
 * lives in the layout, which Next keeps in place between the two, so the chosen side can slide.
 */
export function AccountSwitch({ base = "" }: { base?: string }) {
  const [sliding, setSliding] = useState(false);
  const here = usePathname().slice(base.length);
  const at = TABS.findIndex(({ path }) => here === path || here.startsWith(`${path}/`));
  if (at < 0) return null;
  return (
    <nav aria-label="Account" className="relative mb-6 grid grid-cols-2 rounded-full border border-surface bg-surface-soft p-1 shadow-well">
      <span
        aria-hidden="true"
        onTransitionRun={() => setSliding(true)}
        className={cn("absolute inset-y-1 left-1 w-[calc(50%-4px)] transition-transform duration-base ease-glide", at === 1 && "translate-x-full")}
      >
        {/* Stretches a little on the way, like a drop of liquid. */}
        <span onAnimationEnd={() => setSliding(false)} className={cn("block size-full rounded-full bg-primary shadow-sticker", sliding && "animate-stretch")} />
      </span>
      {TABS.map(({ path, label }, i) => (
        <Link key={path} href={base + path} aria-current={i === at ? "page" : undefined} className={cn("relative grid min-h-11 place-items-center rounded-full font-display transition-colors", i === at ? "font-bold text-on-primary" : "font-semibold text-ink hover:text-primary-press")}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
