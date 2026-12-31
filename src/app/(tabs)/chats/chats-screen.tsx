"use client";

import { useEffect } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { ChatList } from "@/components/chat/chat-list";
import { useChats } from "@/components/chat/store";
import { useAppState } from "@/components/shell/app-state";
import { TopBar } from "@/components/shell/top-bar";
import { Segmented } from "@/components/ui/segmented";

export function ChatsScreen() {
  const { chatTab: kind, setChatTab: setKind } = useAppState();
  // A notification about a room leads to that side.
  useEffect(() => { if (location.hash === "#rooms") { setKind("room"); history.replaceState(history.state, "", location.pathname); } }, [setKind]);
  const { incoming, matches, status } = useChats();
  return (
    <>
      <TopBar title="Chats" />
      <div className="xl:flex">
        <div className="max-w-2xl min-w-0 px-(--gutter) pt-1 pb-6 xl:w-md xl:shrink-0"><div className="mb-3 flex"><Segmented label="Chat type" value={kind} onChange={setKind} options={[{ value: "homie", label: "Homies" }, { value: "room", label: incoming.length ? `Rooms (${incoming.length})` : "Rooms" }]} /></div><ChatList key={kind} kind={kind} /></div>
        {/* A computer has room beside the list. A chat opens there. */}
        {(matches.length > 0 || status === "visitor") && <div className="hidden min-h-[70dvh] flex-1 flex-col items-center justify-center gap-4 px-(--gutter) text-center xl:flex"><ClayArt name="chaiTwo" className="size-40" /><p className="text-lead text-ink-soft">Pick a chat to open it here.</p></div>}
      </div>
    </>
  );
}
