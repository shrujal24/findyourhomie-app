"use client";

import { useSyncExternalStore } from "react";
import { shortTime } from "@/lib/chat-time";

const never = () => () => {};
/** "5m", "Mon" or "Dec 2", in the reader's own time zone. Only their browser knows that, so it is empty until then. */
export function When({ at, className }: { at: string; className?: string }) {
  const here = useSyncExternalStore(never, () => true, () => false);
  return <time dateTime={at} className={className}>{here && shortTime(at)}</time>;
}
