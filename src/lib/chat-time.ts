const DAY = 86_400_000;
const dayOf = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const daysAgo = (date: Date, now = new Date()) => Math.round((dayOf(now) - dayOf(date)) / DAY);

export const clock = (at: string) => new Date(at).toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
export const sameDay = (a: string, b: string) => dayOf(new Date(a)) === dayOf(new Date(b));

/** For the line between days: "Today", "Yesterday", "Mon, Dec 22". */
export function dayName(at: string) {
  const date = new Date(at), ago = daysAgo(date);
  return ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : date.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" });
}
/** For the list of chats: "now", "5m", "3:41 p.m.", "Mon", "Dec 2". */
export function shortTime(at: string) {
  const date = new Date(at), minutes = Math.floor((Date.now() - date.getTime()) / 60_000), ago = daysAgo(date);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  return ago <= 0 ? clock(at) : ago < 7 ? date.toLocaleDateString("en-CA", { weekday: "short" }) : date.toLocaleDateString("en-CA", { month: "short", day: "numeric" });
}
