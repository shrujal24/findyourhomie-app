"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { adminDo, reportedChat, type ChatLine, type Deed } from "@/lib/admin-actions";
import { cn } from "@/lib/cn";

function useDeed() {
  const router = useRouter(), toast = useToast(), [busy, start] = useTransition();
  const run = (what: Deed, target: string, why?: string, then?: () => void) => start(async () => {
    if (!(await adminDo(what, target, why).catch(() => false))) return toast({ tone: "error", text: "That didn't work. Nothing was changed." });
    then?.();
    toast({ tone: "success", text: "Done." });
    router.refresh();
  });
  return [busy, run] as const;
}

export function Act({ what, target, main, children }: { what: Deed; target: string; main?: boolean; children: ReactNode }) {
  const [busy, run] = useDeed();
  return <Button variant={main ? "primary" : "secondary"} loading={busy} onClick={() => run(what, target)}>{children}</Button>;
}

/** Pausing an account always comes with a reason, because the person sees it. */
export function Suspend({ target, name }: { target: string; name: string }) {
  const [busy, run] = useDeed(), [open, setOpen] = useState(false), [why, setWhy] = useState("");
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Pause account</Button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={`Pause ${name}?`} footer={<Button full loading={busy} disabled={!why.trim()} onClick={() => run("suspend", target, why, () => setOpen(false))}>Pause account</Button>}>
        <p className="mb-4">They disappear from the app until you restore them. They will read this reason:</p>
        <TextArea aria-label="Reason" rows={3} value={why} onChange={setWhy} max={300} />
      </BottomSheet>
    </>
  );
}

export function ReadChat({ report, name }: { report: string; name: string }) {
  const toast = useToast(), [lines, setLines] = useState<ChatLine[] | null>(null), [busy, setBusy] = useState(false);
  return (
    <>
      <Button variant="secondary" loading={busy} onClick={async () => { setBusy(true); const found = await reportedChat(report).catch(() => null); setBusy(false); if (found) setLines(found); else toast({ tone: "error", text: "We couldn't open that chat." }); }}>Read the reported chat</Button>
      <BottomSheet open={lines !== null} onClose={() => setLines(null)} title="Last messages">
        <p className="mb-4 text-small text-ink-soft">Only for handling this report. That you looked is written down.</p>
        {lines?.length === 0 && <p>No messages.</p>}
        <ul className="space-y-2">{[...(lines ?? [])].reverse().map((l, i) => <li key={i} className={cn("rounded-panel px-4 py-2 break-words", l.from_reported ? "bg-surface-warm" : "ml-8 bg-surface-soft")}><span className="block text-caption text-ink-soft">{l.from_reported ? name : "The person who reported"}</span>{l.photo ? "Sent a photo" : l.body}</li>)}</ul>
      </BottomSheet>
    </>
  );
}
