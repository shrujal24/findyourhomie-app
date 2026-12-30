"use client";

import { Ban, Flag, HeartOff } from "lucide-react";
import { useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { MenuGroup, MenuRow } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { blockHomie, reportHomie, unmatch } from "@/lib/chat-actions";
import { NO_REPORT, REPORT_PROBLEMS, ReportForm } from "./report-form";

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
  const [said, setSaid] = useState(NO_REPORT);
  const [busy, setBusy] = useState(false);

  // Each opening starts at the beginning.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) { setWasOpen(open); if (open) { setStep("menu"); setSaid(NO_REPORT); } }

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
    if (!said.reason) return;
    setBusy(true);
    const answer = await reportHomie(id, said.reason, said.details).catch(() => "failed" as const);
    setBusy(false);
    if (answer === "sent") return setStep("reported");
    toast({ tone: "error", text: REPORT_PROBLEMS[answer] });
  }

  const back = <Button variant="ghost" full disabled={busy} onClick={() => setStep("menu")}>Go back</Button>;
  const footer = {
    menu: null,
    unmatch: <><Button variant="danger" full loading={busy} onClick={() => void leave(() => unmatch(match), `You're no longer matched with ${name}.`)}>Unmatch</Button>{back}</>,
    block: <><Button variant="danger" full loading={busy} onClick={() => void block()}>Block {name}</Button>{back}</>,
    report: <><Button full loading={busy} disabled={!said.reason} onClick={() => void report()}>Send report</Button>{back}</>,
    reported: <><Button variant="danger" full loading={busy} onClick={() => void block()}>Block {name} too</Button><Button variant="ghost" full disabled={busy} onClick={onClose}>Not now</Button></>,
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
      {step === "report" && <ReportForm value={said} onChange={setSaid} note={`${name} won't know you reported them.${match ? " We may read the last messages of this chat to understand." : ""} In danger right now? Call 911.`} />}
      {step === "reported" && <p>Thank you. We&apos;ll look into it. {name} won&apos;t know it was you.</p>}
    </BottomSheet>
  );
}
