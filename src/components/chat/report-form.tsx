"use client";

import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { REPORT_MAX, REPORT_REASONS, type ReportReason } from "@/lib/chat";
import { reportThing } from "@/lib/chat-actions";
import { cn } from "@/lib/cn";

type Report = { reason: ReportReason | null; details: string };
export const NO_REPORT: Report = { reason: null, details: "" };
export const REPORT_PROBLEMS = { too_many: "You've sent a lot of reports today. Try again tomorrow.", failed: "Your report didn't send. Check your connection and try again." };

/** What's wrong, and a few words about it. */
export function ReportForm({ value, onChange, note }: { value: Report; onChange: (value: Report) => void; note: string }) {
  return (
    <div className="space-y-6">
      <div role="radiogroup" aria-label="What's wrong?" className="space-y-2">
        {REPORT_REASONS.map((r) => {
          const on = r.id === value.reason;
          return (
            <button key={r.id} type="button" role="radio" aria-checked={on} onClick={() => onChange({ ...value, reason: r.id })} className={cn("flex min-h-12 w-full items-center gap-3 rounded-control border-2 px-4 py-2 text-left font-semibold transition active:scale-[0.99]", on ? "border-primary bg-surface-soft" : "border-line bg-surface")}>
              <span className={cn("size-5 shrink-0 rounded-full border-2", on ? "border-[6px] border-primary" : "border-line-strong")} aria-hidden="true" />{r.label}
            </button>
          );
        })}
      </div>
      <TextArea aria-label="What happened? You can leave this empty." placeholder="What happened? (optional)" value={value.details} onChange={(details) => onChange({ ...value, details })} max={REPORT_MAX} />
      <p className="text-small text-ink-soft">{note}</p>
    </div>
  );
}

/** Reports a room or a story. Nobody hears who did it. */
export function ReportThing({ what, id, open, onClose }: { what: "room" | "story"; id: string; open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [report, setReport] = useState(NO_REPORT);
  const [busy, setBusy] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) { setWasOpen(open); if (open) setReport(NO_REPORT); }
  async function send() {
    setBusy(true);
    const answer = await reportThing(what, id, report.reason, report.details).catch(() => "failed" as const);
    setBusy(false);
    if (answer !== "sent") return toast({ tone: "error", text: REPORT_PROBLEMS[answer] });
    onClose();
    toast({ tone: "success", text: "Report sent. Thank you, we'll look into it." });
  }
  return (
    <BottomSheet open={open} onClose={onClose} title={`Report this ${what}`} footer={<Button full loading={busy} disabled={!report.reason} onClick={() => void send()}>Send report</Button>}>
      <ReportForm value={report} onChange={setReport} note="They won't know it was you. In danger right now? Call 911." />
    </BottomSheet>
  );
}
