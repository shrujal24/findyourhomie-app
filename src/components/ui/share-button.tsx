"use client";

import { Share2 } from "lucide-react";
import type { ReactNode } from "react";
import { useToast } from "./toast";

/** Opens the phone's own share sheet. Where there is none, it copies the link and says so. */
export function useShare() {
  const toast = useToast();
  return async (path: string, title: string) => {
    const url = new URL(path, location.origin).href;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { return await navigator.share({ title, url }); } catch (e) { if ((e as Error).name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); toast({ tone: "success", text: "Link copied. Paste it anywhere." }); }
    catch { toast({ text: `Copy this link: ${url}` }); }
  };
}

export function ShareButton({ path, title, children, className }: { path: string; title: string; children?: ReactNode; className?: string }) {
  const share = useShare();
  return <button type="button" aria-label={children ? undefined : `Share ${title}`} onClick={() => void share(path, title)} className={className ?? "grid size-11 shrink-0 place-items-center rounded-full bg-surface-soft text-ink transition hover:bg-mint active:scale-90"}>{children ?? <Share2 size={20} aria-hidden="true" />}</button>;
}
