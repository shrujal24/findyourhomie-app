"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { RoomRequests } from "@/components/cards/request-cards";
import { MessageCircle } from "lucide-react";
import { useAppState } from "@/components/shell/app-state";
import { TopBar } from "@/components/shell/top-bar";
import { EmptyState } from "@/components/ui/feedback";
import { SearchBar } from "@/components/ui/fields";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { CHATS, homieById, NEW_MATCHES } from "@/lib/mock-data";

export function ChatsScreen() {
  const toast = useToast();
  const { chatTab: kind, setChatTab: setKind } = useAppState();
  const [search, setSearch] = useState("");
  const soon = () => toast({ text: "Conversations are coming in a later build." });
  const chats = CHATS.filter((c) => c.kind === kind && homieById(c.homieId).name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <>
      <TopBar title="Chats">
        <Segmented label="Chat type" value={kind} onChange={setKind} options={[{ value: "homie", label: "Homies" }, { value: "room", label: "Rooms" }]} />
      </TopBar>
      <div className="max-w-2xl px-(--gutter) pt-1 pb-6">
        <SearchBar label="Search chats" placeholder="Search by name" value={search} onChange={setSearch} />
        {kind === "homie" && !search && (
          <section className="mt-6">
            <h2 className="text-lead font-semibold">New matches</h2>
            <ul className="mt-3 flex gap-4">
              {NEW_MATCHES.map((id) => {
                const h = homieById(id);
                return (
                  <li key={id}>
                    <button type="button" onClick={soon} aria-label={`Say hi to ${h.name}`} className="flex flex-col items-center gap-2 rounded-panel">
                      <span className="rounded-full border-3 border-accent p-1"><Avatar person={h} size={64} /></span>
                      <span className="text-small font-semibold">{h.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {kind === "room" && !search && <RoomRequests />}
        {kind === "room" && !search && <h2 className="mt-8 text-lead font-semibold">Room chats</h2>}
        {chats.length === 0 ? (
          <EmptyState icon={MessageCircle} title="No chats here" body="Try another name. Chats open once you both say yes." />
        ) : (
          <ul className={cn("overflow-hidden rounded-card bg-surface shadow-card", kind === "room" && !search ? "mt-3" : "mt-6")}>
            {chats.map((c) => {
              const h = homieById(c.homieId);
              return (
                <li key={c.id} className="border-line not-last:border-b">
                  <button type="button" onClick={soon} className="flex w-full items-center gap-4 p-4 text-left transition hover:bg-surface-soft focus-visible:-outline-offset-3">
                    <Avatar person={h} size={54} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-lead font-semibold">{h.name}</span>
                        <span className="text-small text-ink-soft">{c.time}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <span className={cn("min-w-0 flex-1 truncate", c.unread ? "font-semibold" : "text-ink-soft")}>{c.last}</span>
                        {c.unread > 0 && (
                          <span className="grid h-5.5 min-w-5.5 place-items-center rounded-full bg-accent-fill px-2 text-caption font-bold text-on-accent">{c.unread}<span className="sr-only"> unread</span></span>
                        )}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
