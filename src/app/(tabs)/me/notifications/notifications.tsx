"use client";

import { BedDouble, BookOpen, CloudOff, Hand, MessageCircle, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { sawNotices } from "@/components/chat/store";
import { TABS } from "@/components/shell/app-nav";
import { useAppState } from "@/components/shell/app-state";
import { ListWaiting, PageTrouble } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { When } from "@/components/ui/when";
import { readNotices } from "@/lib/account-actions";
import { cn } from "@/lib/cn";
import type { Notice, NoticeKind } from "@/lib/notices";

const who = (n: Notice) => n.who ?? "Someone";
const KINDS: Record<NoticeKind, { icon: LucideIcon; text: (n: Notice) => ReactNode; href: (n: Notice) => string }> = {
  match: { icon: Hand, text: (n) => <>It&apos;s a match with <b>{who(n)}</b>. Say hi!</>, href: (n) => (n.chat ? `/chats/${n.chat}` : "/chats") },
  homie: { icon: Hand, text: (n) => <><b>{who(n)}</b> wants to be your homie. Say yes to chat.</>, href: () => "/likes" },
  request: { icon: BedDouble, text: (n) => <><b>{who(n)}</b> asked about {n.room?.title ?? "your room"}. You have 48 hours to answer.</>, href: () => "/chats" },
  accepted: { icon: MessageCircle, text: (n) => <><b>{who(n)}</b> said yes about {n.room?.title ?? "the room"}. You can chat now.</>, href: (n) => (n.chat ? `/chats/${n.chat}` : "/chats") },
  closed: { icon: BedDouble, text: (n) => <>{n.room?.title ?? "A room you asked about"} wasn&apos;t a fit this time. There are others.</>, href: () => "/rooms" },
  story_ask: { icon: BookOpen, text: (n) => <><b>{who(n)}</b> tagged you in a story. Is it OK to share?</>, href: () => "/me/stories" },
  story_yes: { icon: BookOpen, text: (n) => <><b>{who(n)}</b> is happy with your story, so it&apos;s live.</>, href: (n) => (n.story ? `/s/${n.story.id}` : "/me/stories") },
  story_no: { icon: BookOpen, text: (n) => <><b>{who(n)}</b> would rather not share {n.story ? `“${n.story.title}”` : "your story"}. It stays private.</>, href: () => "/me/stories" },
};

/** The bell is on every tab, so this leads back to the one they came from. */
export function NoticesBar() {
  const { lastTab } = useAppState();
  return <TopBar title="Notifications" back={TABS.find((tab) => tab.href === lastTab)!} />;
}

export function Notifications() {
  const { setChatTab } = useAppState();
  const [state, setState] = useState<Notice[] | "signed_out" | "failed" | null>(null);
  // Going up asks again.
  const [tries, setTries] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    fetch("/notices", { cache: "no-store", signal: stop.signal }).then(async (answer) => {
      if (!answer.ok) return setState(answer.status === 401 ? "signed_out" : "failed");
      const notices = (await answer.json()) as Notice[];
      setState(notices);
      // The new ones stay marked on this screen. Next time they count as seen.
      if (notices.some((n) => !n.seen) && (await readNotices(Math.max(...notices.map((n) => n.id))).catch(() => false))) sawNotices();
    }).catch(() => { if (!stop.signal.aborted) setState((old) => (Array.isArray(old) ? old : "failed")); });
    return () => stop.abort();
  }, [tries]);

  if (state === null) return <ListWaiting />;
  if (state === "signed_out") return <PageTrouble problem="signed_out" what="your notifications" />;
  if (state === "failed") return <EmptyState icon={CloudOff} title="We couldn't load your notifications" body="Check your connection and try again." action={<Button variant="secondary" onClick={() => { setState(null); setTries((n) => n + 1); }}>Try again</Button>} />;
  if (state.length === 0) return <EmptyState art={<ClayArt name="chai" />} title="Nothing new yet" body="Requests, matches and stories about you show up here." />;
  return (
    <ul className="stagger overflow-hidden rounded-card bg-surface shadow-card">
      {state.map((n) => {
        const { icon: Icon, text, href } = KINDS[n.kind];
        return (
          <li key={n.id} className="border-line not-last:border-b">
            <Link href={href(n)} onClick={() => { if (n.kind === "request") setChatTab("room"); }} className={cn("flex items-start gap-4 p-4 transition hover:bg-surface-soft active:bg-surface-soft focus-visible:-outline-offset-3", !n.seen && "bg-surface-soft")}>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage"><Icon size={20} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1 self-center break-words">{text(n)}{!n.seen && <span className="sr-only"> New.</span>}</span>
              <When at={n.at} className="shrink-0 pt-2 text-small text-ink-soft" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
