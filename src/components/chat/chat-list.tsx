"use client";

import { CloudOff, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { SampleTag } from "@/components/cards/homie-cards";
import { RoomRequests } from "@/components/cards/request-cards";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { SearchBar } from "@/components/ui/fields";
import type { Match } from "@/lib/chat";
import { shortTime } from "@/lib/chat-time";
import { cn } from "@/lib/cn";
import { INCOMING_REQUESTS, SENT_REQUESTS } from "@/lib/mock-data";
import { SAMPLE_CHATS } from "@/lib/sample-chats";
import { syncChats, useChats } from "./store";

type Row = Match & { when?: string };
const lastWords = ({ last }: Row) => (last ? `${last.mine ? "You: " : ""}${last.photo ? "Sent a photo" : last.text}` : "");

/** New matches and conversations. `current` marks the open one, beside a conversation on wide screens. */
export function ChatList({ kind, current }: { kind: "homie" | "room"; current?: string }) {
  const { status, matches: every, samples, incoming, sent, mine } = useChats();
  const forRooms = kind === "room", matches = every.filter((m) => Boolean(m.room) === forRooms);
  const [search, setSearch] = useState("");
  const [trying, setTrying] = useState(false);

  // Samples only while there is nothing real to show, so the two never mix.
  const nothing = matches.length === 0 && !(forRooms && (incoming.length || sent.length));
  const visitor = status === "visitor", pretend = visitor || (status === "ready" && samples && nothing);
  const requests = forRooms && !search && (pretend ? { incoming: INCOMING_REQUESTS, sent: SENT_REQUESTS } : { incoming, sent, mine });
  const rows: Row[] = pretend ? SAMPLE_CHATS.filter((c) => c.kind === kind) : matches;
  const found = rows.filter((m) => m.homie.name.toLowerCase().includes(search.trim().toLowerCase()));
  const fresh = found.filter((m) => !m.last), chats = found.filter((m) => m.last);

  if (status === "loading") return <ChatListSkeleton />;
  if (status === "failed") {
    const again = async () => { setTrying(true); await syncChats(); setTrying(false); };
    return <EmptyState icon={CloudOff} title="We couldn't load your chats" body="Check your connection and try again." action={<Button variant="secondary" loading={trying} onClick={() => void again()}>Try again</Button>} />;
  }
  if (nothing && !pretend && forRooms) return <EmptyState art={<ClayArt name="bed" />} title="No room requests yet" body="Ask about a room, or post yours, and it all happens here." action={<Link href="/rooms" className={buttonClass()}>Browse rooms</Link>} />;
  if (nothing && !pretend) return <EmptyState art={<ClayArt name="chaiTwo" />} title="No matches yet" body="When you and a homie both say yes, your chat opens here." action={<Link href="/homies" className={buttonClass()}>Find homies</Link>} />;

  return (
    <>
      {rows.length > 0 && <SearchBar label="Search chats" placeholder="Search by name" value={search} onChange={setSearch} />}
      {pretend && !search && (
        <p className="mt-4 rounded-panel bg-surface-soft px-4 py-3 text-small">
          {visitor ? "These are samples, to show how it works. Sign up to match and chat with real people." : forRooms ? "These are samples, to show how it works. They go away with your first room request." : "These are samples, to show how it works. They go away with your first match."}
        </p>
      )}
      {requests && <RoomRequests {...requests} />}
      {fresh.length > 0 && (
        <section className="mt-6">
          <h2 className="text-lead font-semibold">{forRooms ? "Accepted, say hi" : "New matches"}</h2>
          <ul className="stagger no-scrollbar -mx-(--gutter) mt-3 flex gap-4 overflow-x-auto px-(--gutter) py-1">
            {fresh.map((m) => (
              <li key={m.id} className="shrink-0">
                <Link href={`/chats/${m.id}`} aria-label={`Say hi to ${m.homie.name}`} className="flex w-20 flex-col items-center gap-2 rounded-panel transition active:scale-95">
                  <span className={cn("flex rounded-full border-3 p-1", m.seen ? "border-sage" : "border-accent")}><Avatar person={m.homie} size={64} /></span>
                  <span className="max-w-full truncate text-small font-semibold">{m.homie.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {forRooms && !search && chats.length > 0 && <h2 className="mt-8 text-lead font-semibold">Room chats</h2>}
      {chats.length > 0 && (
        <ul aria-label="Chats" className={cn("stagger overflow-hidden rounded-card bg-surface shadow-card", forRooms && !search ? "mt-3" : "mt-6")}>
          {chats.map((m) => (
            <li key={m.id} className="border-line not-last:border-b">
              <Link href={`/chats/${m.id}`} aria-current={m.id === current ? "page" : undefined} className={cn("flex w-full items-center gap-4 p-4 text-left transition focus-visible:-outline-offset-3", m.id === current ? "bg-surface-soft" : "hover:bg-surface-soft active:bg-surface-soft")}>
                <Avatar person={m.homie} size={54} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="flex min-w-0 items-baseline gap-2 font-display text-lead font-semibold"><span className="truncate">{m.homie.name}</span>{m.homie.sample && <SampleTag />}</span>
                    <span className="shrink-0 text-small text-ink-soft">{m.when ?? shortTime(m.last!.at)}</span>
                  </span>
                  {m.room && <span className="block truncate text-small text-ink-soft">{m.room.title}</span>}
                  <span className="flex items-center gap-2">
                    <span className={cn("min-w-0 flex-1 truncate", m.unread ? "font-semibold" : "text-ink-soft")}>{lastWords(m)}</span>
                    {m.unread > 0 && (
                      <span key={m.unread} className="grid h-5.5 min-w-5.5 animate-beat place-items-center rounded-full bg-accent px-2 text-caption font-bold text-on-accent">{m.unread > 99 ? "99+" : m.unread}<span className="sr-only"> unread</span></span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {rows.length > 0 && found.length === 0 && <EmptyState icon={MessageCircle} title="No chats here" body="Try another name. Chats open once you both say yes." />}
      {!forRooms && found.length > 0 && chats.length === 0 && !search && <div className="mt-12 flex flex-col items-center gap-3 text-center text-ink-soft"><ClayArt name="chaiTwo" className="size-28" /><p>Say hi to a new match to start your first chat.</p></div>}
    </>
  );
}

/** The shape of the list, so nothing moves when it arrives. */
export function ChatListSkeleton() {
  return (
    <div role="status" aria-label="Loading chats">
      <Skeleton className="h-13 rounded-full" />
      <Skeleton className="mt-6 h-6 w-32" />
      <div className="mt-4 flex gap-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="size-19 rounded-full" />)}</div>
      <div className="mt-12 space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-panel" />)}</div>
    </div>
  );
}
