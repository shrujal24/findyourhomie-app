"use server";

import { call } from "./call";
import { isId } from "./chat";

const DEEDS = ["suspend", "restore", "hide room", "show room", "hide story", "show story", "close report", "close help"] as const;
export type Deed = (typeof DEEDS)[number];

/** Everything an admin can do. The database checks that they are one, and writes each action down. */
export async function adminDo(what: Deed, target: unknown, why?: unknown): Promise<boolean> {
  if (!DEEDS.includes(what) || !isId(target) || (what === "suspend" && (typeof why !== "string" || !why.trim() || why.length > 300))) return false;
  const answer = await call("admin_do", { what, target, why: what === "suspend" ? (why as string).trim() : null });
  return !("problem" in answer) && answer.data === true;
}
export type ChatLine = { from_reported: boolean; body: string | null; photo: boolean; sent_at: string };
/** The last messages of a chat someone reported. Looking is written down too. */
export async function reportedChat(report: unknown): Promise<ChatLine[] | null> {
  if (!isId(report)) return null;
  const answer = await call("admin_report_chat", { report });
  return "problem" in answer ? null : (answer.data as ChatLine[]);
}
