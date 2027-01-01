"use client";

import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { OtpInput, TextField } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { confirmEmailCode, sendEmailCodes, type EmailAnswer } from "@/lib/account-actions";
import { useResendTimer } from "@/lib/auth/use-auth-action";
import { checkCode, checkEmail, cleanEmail } from "@/lib/auth/validate";

type Step = "email" | "new" | "current";
type Problem = Extract<EmailAnswer, { problem: string }>["problem"] | "offline";
const SAY: Record<Problem, string> = {
  email_invalid: "Enter a valid email, like name@example.com.",
  same: "That's the email you already use.",
  taken: "We can't use that email. Try another one.",
  wait: "We just sent a code. Wait a minute, then try again.",
  too_many: "Too many tries. Wait a while, then try again.",
  code_incomplete: "Enter all 6 digits from the email.",
  code_wrong: "That code is wrong or has expired. Check it, or start again.",
  signed_out: "You've been signed out. Log in, then try again.",
  offline: "You're offline. Check your connection and try again.",
  unavailable: "Something went wrong on our side. Please try again.",
};

/**
 * Changes the email someone logs in with. A code goes to the new address and another to the current one, so a typo or a
 * borrowed phone can't take the account away. Closing it half way keeps the step, since people leave to read their email.
 */
export function EmailSheet({ open, onClose, email, google }: { open: boolean; onClose: () => void; email: string; google: boolean }) {
  const router = useRouter(), toast = useToast();
  const form = useRef<HTMLFormElement>(null), busy = useRef(false);
  const [step, setStep] = useState<Step>("email");
  const [typed, setTyped] = useState("");
  const [code, setCode] = useState("");
  const [working, setWorking] = useState<"go" | "again" | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const next = cleanEmail(typed);

  const show = (to: Step) => { setStep(to); setCode(""); setProblem(null); };
  /** One request at a time. Nothing moves on until our server says so. */
  async function ask(kind: "go" | "again", request: () => Promise<EmailAnswer>) {
    if (busy.current) return null;
    busy.current = true;
    setWorking(kind); setProblem(null);
    const answer: EmailAnswer | { problem: "offline" } = navigator.onLine ? await request().catch(() => ({ problem: navigator.onLine ? "unavailable" as const : "offline" as const })) : { problem: "offline" };
    busy.current = false;
    setWorking(null);
    if ("problem" in answer) { setProblem(answer.problem); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus()); return null; }
    return answer.step;
  }
  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (step === "email") {
      const wrong = checkEmail(next) ? "email_invalid" : next === email.toLowerCase() ? "same" : null;
      if (wrong) return setProblem(wrong);
      if (await ask("go", () => sendEmailCodes(next))) show("new");
      return;
    }
    if (checkCode(code)) return setProblem("code_incomplete");
    const then = await ask("go", () => confirmEmailCode(step, next, code));
    if (then === "current") return show("current");
    if (then !== "done") return;
    onClose(); show("email"); setTyped("");
    toast({ tone: "success", text: "Your email is changed." });
    router.refresh();
  }

  const field = problem && (step === "email" ? ["email_invalid", "same", "taken"] : ["code_incomplete", "code_wrong"]).includes(problem) ? SAY[problem] : undefined;
  const strong = (address: string) => <strong className="break-all">{address}</strong>;
  return (
    <BottomSheet
      open={open} onClose={onClose} title={step === "email" ? "Change email" : step === "new" ? "Check your new email" : "One more code"}
      footer={<Button full loading={working === "go"} disabled={working === "again"} onClick={() => void submit()}>{step === "email" ? "Send codes" : step === "new" ? "Continue" : "Change email"}</Button>}
    >
      <form ref={form} onSubmit={(e) => void submit(e)} noValidate aria-label="Change email" className="space-y-4">
        {step === "email" ? (
          <>
            <p>You use {strong(email)} now. We&apos;ll send one code to the new email and one to this one, to be sure it&apos;s you.</p>
            <TextField
              label="New email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="send" placeholder="name@example.com" icon={<Mail size={20} />}
              value={typed} onChange={(e) => { setTyped(e.target.value); setProblem(null); }} error={field}
            />
            {google && <p className="text-small text-ink-soft">You&apos;ll still log in with the same Google account.</p>}
          </>
        ) : (
          <>
            <p>{step === "new" ? <>Enter the six-digit code we sent to {strong(next)}.</> : <>That one worked. Now enter the code we sent to {strong(email)}.</>}</p>
            {/* A new box for each code, so the phone offers the right one. */}
            <OtpInput key={step} label="Six-digit code" value={code} onChange={(value) => { setCode(value); setProblem(null); }} error={field} full />
            <div className="flex flex-wrap items-center justify-center gap-x-2">
              {step === "new" && <SendAgain busy={working !== null} onSend={() => ask("again", () => sendEmailCodes(next)).then((sent) => { if (sent) { setCode(""); toast({ text: "New codes sent. Use the newest ones." }); } })} />}
              <Button variant="ghost" disabled={working !== null} onClick={() => show("email")}>{step === "new" ? "Use another email" : "Start again"}</Button>
            </div>
          </>
        )}
        {problem && !field && <p role="alert" className="rounded-field bg-surface-warm p-3 text-small">{SAY[problem]}</p>}
      </form>
    </BottomSheet>
  );
}

function SendAgain({ busy, onSend }: { busy: boolean; onSend: () => void }) {
  const { left, restart } = useResendTimer();
  return <Button variant="ghost" disabled={busy || left > 0} className="tabular-nums" onClick={() => { restart(); onSend(); }}>{left > 0 ? `Send again in ${left}s` : "Send again"}</Button>;
}
