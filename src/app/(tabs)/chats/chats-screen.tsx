"use client";

import { ChatList } from "@/components/chat/chat-list";
import { useAppState } from "@/components/shell/app-state";
import { TopBar } from "@/components/shell/top-bar";
import { Segmented } from "@/components/ui/segmented";

export function ChatsScreen() {
  const { chatTab: kind, setChatTab: setKind } = useAppState();
  return (
    <>
      <TopBar title="Chats">
        <Segmented label="Chat type" value={kind} onChange={setKind} options={[{ value: "homie", label: "Homies" }, { value: "room", label: "Rooms" }]} />
      </TopBar>
      <div className="max-w-2xl px-(--gutter) pt-1 pb-6"><ChatList key={kind} kind={kind} /></div>
    </>
  );
}
