/** What the bell shows. */
export type NoticeKind = "match" | "request" | "accepted" | "closed" | "story_ask" | "story_yes" | "story_no" | "homie";
export type Notice = { id: number; kind: NoticeKind; seen: boolean; at: string; who: string | null; room: { id: string; title: string } | null; story: { id: string; title: string } | null; chat: string | null };
