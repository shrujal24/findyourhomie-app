import "server-only";
import { createClient } from "@supabase/supabase-js";
import { after } from "next/server";
import { pushConfig } from "./auth/config";
import { getDb } from "./db";
import { isPushAddress, lock, signature, type Device } from "./web-push";

/** What a phone shows. `url` is where a tap leads, and a newer one with the same `tag` replaces the old. */
export type PushNote = { title: string; body: string; url: string; tag: string };
type Row = Device & { kind: "homie" | "match" | "request" | "accepted" | "story_ask" | "story_yes" | "message"; who: string; room: string | null; about: string; many: number };

const CONTACT = "https://findyourhomie.app";
const DAY = 86_400;
/** An open chat asks for new messages every 3 seconds, so by now it has read them and the phone can stay quiet. A room or homie request can be undone in that time too. */
const WAIT_MS = 5_000;

/** Names and rooms only. What a message says stays inside the app, off the lock screen. */
function noteFor({ kind, who, room, about, many }: Row): PushNote {
  switch (kind) {
    case "match": return { title: "It's a match", body: `You and ${who} both said yes. Say hi!`, url: "/chats", tag: about };
    case "homie": return { title: `${who} wants to be your homie`, body: "See their profile and say yes to chat.", url: "/likes", tag: `homie-${about}` };
    case "request": return { title: `${who} asked about your room`, body: `${room ?? "Your room"}. You have 48 hours to answer.`, url: "/chats#rooms", tag: `${kind}-${about}` };
    case "accepted": return { title: `${who} said yes`, body: `You can chat about ${room ?? "the room"} now.`, url: "/chats#rooms", tag: about };
    case "story_ask": return { title: `${who} tagged you in a story`, body: "Is it OK to share?", url: "/me/stories", tag: `story-${about}` };
    case "story_yes": return { title: "Your story is live", body: `${who} is happy with it.`, url: "/me/stories", tag: `story-${about}` };
    case "message": return { title: who, body: many === 1 ? "Sent you a message." : `Sent you ${many} messages.`, url: `/chats/${about}`, tag: about };
  }
}

/** Rings one phone. "gone" means it never will again, such as after the app was deleted. */
export async function ring(to: Device, note: PushNote): Promise<"sent" | "gone" | "failed"> {
  const config = pushConfig();
  if (!config || !isPushAddress(to.endpoint, config.local)) return "failed";
  try {
    const answer = await fetch(to.endpoint, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(8_000), body: new Uint8Array(lock(JSON.stringify(note), to)),
      headers: { Authorization: signature(to.endpoint, config.key, CONTACT), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(2 * DAY), Urgency: "high" },
    });
    if (answer.ok) return "sent";
    if (answer.status === 404 || answer.status === 410) return "gone";
    // The number only: the address is private.
    console.error("push: a phone was not reached", answer.status);
  } catch (error) { console.error("push: a phone was not reached", error instanceof Error ? error.name : ""); }
  return "failed";
}

/** Tells the other person's phones what I just did, once my own answer is on its way. It never slows anyone down. */
export function pushAfter(what: "news" | "messages", wait = what === "messages") {
  const config = pushConfig();
  if (!config) return;
  after(async () => {
    const db = await getDb();
    if ("problem" in db) return;
    if (wait) await new Promise((done) => setTimeout(done, WAIT_MS));
    // The server key is needed because nobody may look up someone else's phones. It reads and clears those, nothing more.
    const server = createClient(config.url, config.secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await server.rpc("take_pushes", { actor: db.userId, chats: what === "messages" });
    if (error) return console.error("push: nothing was sent", error.code);
    const rows = data as Row[], answers = await Promise.all(rows.map((row) => ring(row, noteFor(row))));
    const gone = rows.filter((_, i) => answers[i] === "gone").map((r) => r.endpoint);
    if (gone.length) await server.rpc("forget_push_devices", { addresses: gone });
  });
}
