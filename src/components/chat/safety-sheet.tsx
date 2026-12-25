"use client";

import { Ban, Flag, HeartOff } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/fields";
import { MenuGroup, MenuRow } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { REPORT_MAX, REPORT_REASONS, type ReportReason } from "@/lib/chat";
import { blockHomie, reportHomie, unmatch } from "@/lib/chat-actions";
import { cn } from "@/lib/cn";

type Step = "menu" | "unmatch" | "block" | "report" | "reported";
type Props = {
  open: boolean;
  onClose: () => void;
  person: { id: string; name: string };
  /** The chat, if we matched. Without one there is nothing to unmatch. */
  match?: string;
  /** Unmatched or blocked: they are gone from my app. */
  onGone: () => void;
};
const TITLES: Record<Step, (name: string) => string> = {
  menu: () => "Block or report", unmatch: (name) => `Unmatch ${name}?`, block: (name) => `Block ${name}?`, report: (name) => `Report ${name}`, reported: () => "Report sent",
};

/** Unmatch, block and report. Nothing here ever tells the other person. */
export function SafetySheet({ open, onClose, person: { id, name }, match, onGone }: Props) {
  const toast = useToast();
  const [step, setStep] = useState<Step>("menu");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  // Each opening starts at the beginning.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) { setWasOpen(open); if (open) { setStep("menu"); setReason(null); setDetails(""); } }

  async function leave(how: () => Promise<boolean>, done: string) {
    setBusy(true);
    const ok = await how().catch(() => false);
    setBusy(false);
    if (!ok) return toast({ tone: "error", text: "That didn't go through. Check your connection and try again." });
    onClose();
    onGone();
    toast({ tone: "success", text: done });
  }
  const block = () => leave(() => blockHomie(id), `${name} is blocked. You won't see each other again.`);
  async function report() {
    if (!reason) return;
    setBusy(true);
    const answer = await reportHomie(id, reason, details).catch(() => "failed" as const);
    setBusy(false);
    if (answer === "sent") return setStep("reported");
    toast({ tone: "error", text: answer === "too_many" ? "You've sent a lot of reports today. Try again tomorrow." : "Your report didn't send. Check your connection and try again." });
  }

  const back = <Button variant="ghost" full disabled={busy} onClick={() => setStep("menu")}>Go back</Button>;
  const footer = {
    menu: null,
    unmatch: <><Button variant="coral" full loading={busy} onClick={() => void leave(() => unmatch(match), `You're no longer matched with ${name}.`)}>Unmatch</Button>{back}</>,
    block: <><Button variant="coral" full loading={busy} onClick={() => void block()}>Block {name}</Button>{back}</>,
    report: <><Button full loading={busy} disabled={!reason} onClick={() => void report()}>Send report</Button>{back}</>,
    reported: <><Button variant="coral" full loading={busy} onClick={() => void block()}>Block {name} too</Button><Button variant="ghost" full disabled={busy} onClick={onClose}>Not now</Button></>,
  }[step];

  return (
    <BottomSheet open={open} onClose={onClose} title={TITLES[step](name)} footer={footer && <div className="space-y-2">{footer}</div>}>
      {step === "menu" && (
        <MenuGroup>
          {match && <MenuRow icon={<HeartOff size={21} aria-hidden="true" />} title="Unmatch" note="Ends this chat for both of you" onClick={() => setStep("unmatch")} />}
          <MenuRow icon={<Ban size={21} aria-hidden="true" />} title="Block" note="You won't see each other again" onClick={() => setStep("block")} />
          <MenuRow icon={<Flag size={21} aria-hidden="true" />} title="Report" note="Tell us what's wrong" onClick={() => setStep("report")} />
        </MenuGroup>
      )}
      {step === "unmatch" && <p>This chat closes for both of you, and you won&apos;t see each other in Homies again. We won&apos;t tell {name}.</p>}
      {step === "block" && <p>{name} can&apos;t see you or message you, and you won&apos;t see them. {match && "Your chat closes. "}We won&apos;t tell them.</p>}
      {step === "report" && (
        <div className="space-y-6">
          <div role="radiogroup" aria-label="What's wrong?" className="space-y-2">
            {REPORT_REASONS.map((r) => (
              <button key={r.id} type="button" role="radio" aria-checked={r.id === reason} onClick={() => setReason(r.id)} className={cn("flex min-h-12 w-full items-center gap-3 rounded-control border-2 px-4 py-2 text-left font-semibold transition active:scale-[0.99]", r.id === reason ? "border-primary bg-surface-soft" : "border-line bg-surface")}>
                <span className={cn("size-5 shrink-0 rounded-full border-2", r.id === reason ? "border-[6px] border-primary" : "border-line-strong")} aria-hidden="true" />{r.label}
              </button>
            ))}
          </div>
          <TextArea aria-label="What happened? You can leave this empty." placeholder="What happened? (optional)" value={details} onChange={setDetails} max={REPORT_MAX} />
          <p className="text-small text-ink-soft">{name} won&apos;t know you reported them. In danger right now? Call 911.</p>
        </div>
      )}
      {step === "reported" && <p>Thank you. We&apos;ll look into it. {name} won&apos;t know it was you.</p>}
    </BottomSheet>
  );
}
