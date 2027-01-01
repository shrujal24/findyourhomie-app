"use client";

import { BedDouble, Hand, MessageCircle, Plus, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { LifestyleIcon } from "@/components/brand/lifestyle-icon";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { unreadIn, useChats } from "@/components/chat/store";
import { useAppState } from "./app-state";

export const TABS = [
  { href: "/homies", label: "Homies", icon: Users, count: 0, dot: false },
  { href: "/rooms", label: "Rooms", icon: BedDouble, count: 0, dot: false },
  { href: "/chats", label: "Chats", icon: MessageCircle, count: 0, dot: false },
  { href: "/likes", label: "Likes", icon: Hand, count: 0, dot: false },
  { href: "/me", label: "Me", icon: UserRound, count: 0, dot: false },
];

// A friendly word at the foot of the sidebar. Advice only: nothing here is a claim about our users.
const TIPS = {
  homies: { icon: "chai", title: "Break the ice", text: "Start with something you both picked. Chai always counts." },
  rooms: { icon: "bag", title: "See it first", text: "Visit the room, or video call, before you pay anything." },
} as const;

/** `picture` is my main photo, and stands in for the Me icon. "waiting" until we know whether there is one. */
type Tab = (typeof TABS)[number] & { picture?: string | null };
/** What's waiting for me: unread messages and room requests, people who want to be my homie, a match I haven't seen, and anything new behind the bell. */
export type News = { unread: number; likes?: number; match: boolean; notices?: boolean; picture?: string | null };
const withNews = (news?: News): Tab[] => TABS.map((tab) => (tab.href === "/chats" ? { ...tab, count: news?.unread ?? 0 } : tab.href === "/likes" ? { ...tab, count: news?.likes ?? 0 } : tab.href === "/homies" ? { ...tab, dot: news?.match ?? false } : tab.href === "/me" ? { ...tab, dot: news?.notices ?? false, picture: news?.picture } : tab));

function TabIcon({ tab, face = "size-7" }: { tab: Tab; /** How big my photo is. */ face?: string }) {
  return (
    <span className="relative">
      {tab.picture === "waiting" ? <span aria-hidden="true" className={cn(face, "block animate-pulse rounded-full bg-sage/60")} />
        : tab.picture ? <Photo alwaysFill photo={{ src: tab.picture, direct: true }} alt="" sizes="28px" className={cn(face, "rounded-full transition duration-base")} fallback={<span className="grid size-full place-items-center"><tab.icon size={24} aria-hidden="true" /></span>} />
        : <tab.icon size={24} strokeWidth={2} aria-hidden="true" />}
      {tab.count > 0 && (
        <span key={tab.count} className="absolute -top-1.5 -right-2.5 grid animate-beat h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-caption leading-none font-bold text-on-accent" aria-hidden="true">{tab.count > 99 ? "99+" : tab.count}</span>
      )}
      {tab.dot && <span className="absolute -top-0.5 -right-1 size-2.5 animate-beat rounded-full border-2 border-surface bg-accent" aria-hidden="true" />}
    </span>
  );
}

const srNote = (tab: Tab) => (tab.count ? `, ${tab.count} ${tab.href === "/likes" ? "waiting" : "unread"}` : tab.dot ? (tab.href === "/me" ? ", new notifications" : ", new matches") : "");

/** Tab bar on phones and tablets: a white pill with green icons, floating clear of the edges. A thin gold line marks the open tab. */
export function TabBar({ active, inline = false, news }: { active: string; inline?: boolean; news?: News }) {
  return (
    <nav aria-label="Main" className={cn("mx-auto max-w-105 rounded-full border border-line bg-surface shadow-float", !inline && "fixed inset-x-4 bottom-(--nav-gap) z-40 lg:hidden")}>
      <ul className="flex h-(--nav-h) items-center px-3">
        {withNews(news).map((tab) => {
          const on = active.startsWith(tab.href);
          return (
            <li key={tab.href} className="min-w-0 flex-1">
              <Link href={tab.href} aria-current={on ? "page" : undefined} className={cn("flex h-14 flex-col items-center justify-center gap-1 rounded-control transition duration-fast active:scale-95")}>
                <span className={cn("grid h-8 w-12 place-items-center rounded-full transition duration-base", on && "animate-beat ring-2 ring-accent ring-inset")}><TabIcon tab={tab} /></span>
                <span className={cn("text-caption leading-none", on ? "font-bold" : "font-medium")}>{tab.label}<span className="sr-only">{srNote(tab)}</span></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Tip({ active }: { active: string }) {
  const tip = active.startsWith("/rooms") ? TIPS.rooms : TIPS.homies;
  return (
    <aside aria-label="Tip" className="mt-auto rounded-panel border border-surface bg-surface/60 p-4 [@media(max-height:720px)]:hidden">
      <p className="flex items-center gap-2 font-display font-semibold"><LifestyleIcon name={tip.icon} size={24} />{tip.title}</p>
      <p className="mt-1 text-small">{tip.text}</p>
    </aside>
  );
}

/** Left sidebar from 1024px: a frosted pane that floats just inside the window. */
export function Sidebar({ active, inline = false, onPost, news }: { active: string; inline?: boolean; onPost?: () => void; news?: News }) {
  return (
    <div className={cn("w-(--sidebar-w)", inline ? "relative isolate overflow-hidden p-3" : "sticky top-0 hidden h-dvh shrink-0 py-3 pl-3 lg:block")}>
      {inline && <div aria-hidden="true" className="sidebar-glow absolute inset-0 -z-10" />}
      <nav aria-label="Main" className="glass-pane flex h-full flex-col gap-2 rounded-card p-4">
        <Link href="/homies" aria-label="findyourhomie home" className="mt-2 mb-4 ml-1 flex min-h-11 w-fit items-center rounded-control"><Logo /></Link>
        {withNews(news).map((tab) => {
          const on = active.startsWith(tab.href);
          return (
            <Link key={tab.href} href={tab.href} aria-current={on ? "page" : undefined} className={cn("flex min-h-13 items-center gap-4 rounded-control px-4 font-display text-lead transition", on ? "glass-tab font-semibold" : "font-medium text-ink-soft hover:bg-surface-soft hover:text-ink")}>
              <TabIcon tab={tab} face="size-6" />
              {tab.label}<span className="sr-only">{srNote(tab)}</span>
            </Link>
          );
        })}
        <Button variant="yes" full className="mt-4" icon={<Plus size={20} strokeWidth={2.6} aria-hidden="true" />} onClick={onPost}>Post</Button>
        <Tip active={active} />
      </nav>
    </div>
  );
}

/** Wires both navs to the current route. CSS decides which one shows. */
export function AppNav() {
  const pathname = usePathname();
  const { openPost, setLastTab } = useAppState();
  useEffect(() => { if (TABS.some((tab) => tab.href === pathname)) setLastTab(pathname); }, [pathname, setLastTab]);
  const { matches, incoming, asks, notices, photo, status } = useChats();
  const news: News = { unread: unreadIn({ matches }) + incoming.length, likes: asks.length, match: matches.some((m) => !m.seen), notices: notices > 0, picture: status === "loading" ? "waiting" : photo };
  // Stories open from Me.
  const active = pathname === "/stories" ? "/me" : pathname;
  return (
    <>
      {/* Outside the sidebar, which would lift it above the page. It is wider, so the light fades out softly. */}
      <div aria-hidden="true" className="sidebar-glow pointer-events-none fixed inset-y-0 left-0 -z-10 hidden w-90 lg:block" />
      <Sidebar active={active} onPost={openPost} news={news} />
      {/* An open chat fills a phone's screen, so the message box can sit at the bottom. */}
      {!pathname.startsWith("/chats/") && <TabBar active={active} news={news} />}
    </>
  );
}
