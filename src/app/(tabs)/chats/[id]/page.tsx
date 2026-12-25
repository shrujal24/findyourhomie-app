import type { Metadata } from "next";
import { Suspense } from "react";
import { Conversation, ConversationSkeleton } from "@/components/chat/conversation";

export const metadata: Metadata = { title: "Chat" };

/** The page itself holds nothing private: the chat is loaded by the phone, as the person signed in. */
export default function ChatPage({ params }: PageProps<"/chats/[id]">) {
  return <Suspense fallback={<ConversationSkeleton />}><Open params={params} /></Suspense>;
}
async function Open({ params }: Pick<PageProps<"/chats/[id]">, "params">) {
  const { id } = await params;
  return <Conversation key={id} id={id} />;
}
