"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { MenuRow } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { saveStatus } from "@/lib/onboarding/actions";
import { SAVE_PROBLEMS, type LookingStatus } from "@/lib/onboarding/questions";
import type { Hidden } from "@/lib/onboarding/visible";

const STATUS: Record<LookingStatus, { label: string; note: string }> = {
  looking: { label: "Actively looking", note: "Homies can see you" },
  open: { label: "Open to offers", note: "You're visible, but in no rush" },
  found: { label: "Found my homie", note: "You're hidden from the deck" },
};

/**
 * Who can see me. `saved` is missing for visitors without an account, who only try it out.
 * `missing` is what still keeps me out of the deck, whatever the status.
 */
export function LookingStatusRow({ saved, missing }: { saved?: LookingStatus; missing?: Hidden | null }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(saved ?? "looking");
  // The server's answer wins when it changes, such as after choosing on another device.
  const [known, setKnown] = useState(saved);
  if (saved !== known) { setKnown(saved); if (saved) setPicked(saved); }

  async function choose(status: LookingStatus) {
    const before = picked;
    setPicked(status);
    setOpen(false);
    if (!saved || status === before) return;
    const result = await saveStatus(status).catch(() => ({ ok: false, problem: "offline" }) as const);
    if (result.ok) return;
    setPicked(before);
    toast({ text: result.problem === "unavailable" ? "We couldn't change your status. Please try again." : SAVE_PROBLEMS[result.problem] });
  }

  const Icon = picked === "found" ? EyeOff : Eye;
  return (
    <>
      <MenuRow icon={<Icon size={21} aria-hidden="true" />} title="Looking status" note={STATUS[picked].label} onClick={() => setOpen(true)} />
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Looking status">
        <div role="group" aria-label="Looking status" className="space-y-3">
          {(Object.keys(STATUS) as LookingStatus[]).map((s) => (
            <button key={s} type="button" aria-pressed={s === picked} onClick={() => void choose(s)} className={cn("flex min-h-16 w-full items-center gap-4 rounded-panel border-2 px-4 py-2 text-left transition active:scale-[0.99]", s === picked ? "border-primary bg-surface-soft" : "border-line bg-surface")}>
              <span className={cn("size-5 shrink-0 rounded-full border-2", s === picked ? "border-[6px] border-primary" : "border-line-strong")} aria-hidden="true" />
              <span><span className="block font-display text-lead font-semibold">{STATUS[s].label}</span><span className="block text-small text-ink-soft">{missing && s !== "found" ? "You're not in the deck yet" : STATUS[s].note}</span></span>
            </button>
          ))}
        </div>
        {missing && <p className="mt-4 text-small">{missing.why}{missing.fix && <> <Link href={missing.fix.href} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-2">{missing.fix.label}</Link></>}</p>}
        {saved && <p className="mt-4 text-small text-ink-soft">Homies see your first name, age, main photo, areas, budget, move-in date, lifestyle answers and one line in your words. Your other photos and lines show when they open your full profile. They can filter by gender, but it isn&apos;t shown. Your date of birth, work and commute stay private.</p>}
      </BottomSheet>
    </>
  );
}
