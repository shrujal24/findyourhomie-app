"use client";

import { BedDouble, BookOpen, MessageCircle, Plus, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { CHATS, NEW_MATCHES } from "@/lib/mock-data";
import { useAppState } from "./app-state";

const unread = CHATS.reduce((sum, c) => sum + c.unread, 0);

const TABS = [
  { href: "/homies", label: "Homies", icon: Users, count: 0, dot: NEW_MATCHES.length > 0 },
  { href: "/rooms", label: "Rooms", icon: BedDouble, count: 0, dot: false },
  { href: "/chats", label: "Chats", icon: MessageCircle, count: unread, dot: false },
  { href: "/stories", label: "Stories", icon: BookOpen, count: 0, dot: false },
  { href: "/me", label: "Me", icon: UserRound, count: 0, dot: false },
];

type Tab = (typeof TABS)[number];

function TabIcon({ tab, active }: { tab: Tab; active: boolean }) {
  return (
    <span className="relative">
      <tab.icon size={24} strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
      {tab.count > 0 && (
        <span className="absolute -top-1.5 -right-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] leading-none font-bold text-on-accent" aria-hidden="true">{tab.count}</span>
      )}
      {tab.dot && <span className="absolute -top-0.5 -right-1 size-2.5 rounded-full border-2 border-surface bg-accent" aria-hidden="true" />}
    </span>
  );
}

const srNote = (tab: Tab) => (tab.count ? `, ${tab.count} unread` : tab.dot ? ", new matches" : "");

/** Bottom tab bar on phones and tablets. */
export function TabBar({ active, inline = false }: { active: string; inline?: boolean }) {
  return (
    <nav aria-label="Main" className={cn("rounded-t-[26px] bg-surface shadow-[0_-4px_24px_rgb(var(--shadow-tint)/0.1)]", !inline && "fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] lg:hidden")}>
      <ul className="mx-auto flex h-(--nav-h) max-w-130 items-center px-1.5">
        {TABS.map((tab) => {
          const on = active.startsWith(tab.href);
          return (
            <li key={tab.href} className="min-w-0 flex-1">
              <Link href={tab.href} aria-current={on ? "page" : undefined} className={cn("flex h-14 flex-col items-center justify-center gap-0.5 rounded-control", on ? "text-ink" : "text-ink-soft")}>
                <span className={cn("grid h-8 w-14 place-items-center rounded-full transition duration-300", on && "bg-mint")}><TabIcon tab={tab} active={on} /></span>
                <span className={cn("text-xs leading-none", on ? "font-bold" : "font-medium")}>{tab.label}<span className="sr-only">{srNote(tab)}</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Left sidebar from 1024px. */
export function Sidebar({ active, inline = false, onPost }: { active: string; inline?: boolean; onPost?: () => void }) {
  return (
    <nav aria-label="Main" className={cn("w-[264px] flex-col gap-1.5 bg-surface p-5", inline ? "flex rounded-card" : "sticky top-0 hidden h-dvh shrink-0 border-r border-line lg:flex")}>
      <Link href="/homies" aria-label="findyourhomie home" className="mt-1 mb-6 flex min-h-11 w-fit items-center rounded-control"><Logo /></Link>
      {TABS.map((tab) => {
        const on = active.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} aria-current={on ? "page" : undefined} className={cn("flex min-h-13 items-center gap-3.5 rounded-control px-4 font-display text-[17px] transition", on ? "bg-mint font-semibold" : "font-medium text-ink-soft hover:bg-surface-soft hover:text-ink")}>
            <TabIcon tab={tab} active={on} />
            {tab.label}<span className="sr-only">{srNote(tab)}</span>
          </Link>
        );
      })}
      <Button variant="coral" full className="mt-6" icon={<Plus size={20} strokeWidth={2.6} aria-hidden="true" />} onClick={onPost}>Post</Button>
    </nav>
  );
}

/** Wires both navs to the current route. CSS decides which one shows. */
export function AppNav() {
  const pathname = usePathname();
  const { openPost } = useAppState();
  return (
    <>
      <Sidebar active={pathname} onPost={openPost} />
      <TabBar active={pathname} />
    </>
  );
}
