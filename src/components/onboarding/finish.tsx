"use client";

import { Bell } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { TextArea } from "@/components/ui/fields";
import { cn } from "@/lib/cn";
import { DEAL_BREAKERS, DEAL_BREAKER_MAX, NO_PROMPTS, PROMPT_MAX, promptProblem, PROMPTS, type DealBreaker, type PromptId, type Prompts } from "@/lib/onboarding/questions";
import homie from "../../../designs/04-onboarding/assets/food/homie.png";
import chai from "../../../designs/04-onboarding/assets/quiz/chai.png";
import { Homie } from "./homie";
import css from "./onboarding.module.css";
import { Step, Tick, type StepProps } from "./step";

type Frame = Pick<StepProps, "onBack" | "onSkip" | "onContinue" | "saving" | "problem" | "progress" | "label">;

/** Up to three things someone can't live without. None is an answer too. */
export function DealBreakersQuestion({ value, onChange, ...step }: Frame & { value: DealBreaker[]; onChange: (value: DealBreaker[]) => void }) {
  const [over, setOver] = useState(false);
  const full = value.length >= DEAL_BREAKER_MAX;
  const toggle = (id: DealBreaker) => {
    const on = value.includes(id);
    setOver(!on && full);
    if (on) onChange(value.filter((v) => v !== id)); else if (!full) onChange([...value, id]);
  };
  return (
    <Step title="Any deal-breakers?" hint={`Pick up to ${DEAL_BREAKER_MAX}. We'll only show homies who fit.`} foot={<Homie flip cheer={value} />} {...step}>
      {({ labelledBy, describedBy }) => (
        <>
          <div className="mb-3 flex min-h-6 items-center gap-2 text-small font-bold text-primary">
            <span aria-hidden="true" className="flex gap-1">{Array.from({ length: DEAL_BREAKER_MAX }, (_, i) => <i key={i} className={cn("size-2.5 rounded-full transition-colors duration-fast", i < value.length ? "bg-primary" : "bg-mint/60")} />)}</span>
            <p role="status">{value.length} of {DEAL_BREAKER_MAX}{over && full && <span className="font-medium text-ink">. Take one off to swap.</span>}</p>
          </div>
          <div role="group" aria-labelledby={labelledBy} aria-describedby={describedBy} className={css.choices}>
            {DEAL_BREAKERS.map(({ id, label }) => {
              const on = value.includes(id), rest = full && !on;
              return (
                <label key={id} data-on={on || undefined} className={cn(css.choice, "relative flex cursor-pointer items-end rounded-panel border px-3 pb-3 leading-tight font-bold tracking-tight transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink active:scale-[0.98]", on ? "border-primary bg-surface-soft" : rest ? "border-dashed border-line-strong text-ink-soft" : "border-line bg-surface")}>
                  {/* Still answers a tap when three are picked, to say why nothing changed. */}
                  <input type="checkbox" value={id} checked={on} aria-disabled={rest || undefined} onChange={() => toggle(id)} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none" />
                  <span className="pointer-events-none">{label}</span>
                  <Tick on={on} small className={cn("pointer-events-none absolute top-3 right-3", rest && "opacity-50")} />
                </label>
              );
            })}
          </div>
        </>
      )}
    </Step>
  );
}

/** Short lines that start a conversation. Tick one and finish the sentence. */
export function AboutMeQuestion({ value, onChange, onContinue, ...step }: Frame & { value: Prompts | null; onChange: (value: Prompts) => void }) {
  const id = useId();
  const form = useRef<HTMLDivElement>(null);
  const [tried, setTried] = useState(false);
  // Unticking keeps the words here, in case it was a slip.
  const [kept, setKept] = useState<Partial<Prompts>>({});
  const all = value ?? NO_PROMPTS;
  const wrong = PROMPTS.find((p) => promptProblem(all[p.id]));
  const box = (prompt: PromptId) => form.current?.querySelector<HTMLTextAreaElement>(`textarea[name=${prompt}]`);
  const toggle = (prompt: PromptId) => {
    const text = all[prompt];
    if (text !== null) { setKept({ ...kept, [prompt]: text }); return onChange({ ...all, [prompt]: null }); }
    // Drawn at once and focused inside the tap, which is the only time iPhones open the keyboard.
    flushSync(() => onChange({ ...all, [prompt]: kept[prompt] ?? "" }));
    box(prompt)?.focus();
  };
  const go = () => { if (!wrong) return onContinue(); setTried(true); box(wrong.id)?.focus(); };
  return (
    <Step title="A little about you" hint="Finish as many as you like." onContinue={go} foot={<Homie beside={chai} cheer={PROMPTS.map((p) => all[p.id] !== null)} />} {...step}>
      {() => (
        <div ref={form} className="grid gap-4">
          {PROMPTS.map((prompt) => {
            const text = all[prompt.id], on = text !== null;
            return (
              <div key={prompt.id}>
                <label className={cn("relative flex min-h-14 cursor-pointer items-center gap-3 rounded-panel border px-4 font-bold tracking-tight transition duration-fast has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink active:scale-[0.98]", on ? "border-primary bg-surface-soft" : "border-line bg-surface shadow-sticker")}>
                  <input type="checkbox" value={prompt.id} checked={on} onChange={() => toggle(prompt.id)} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-panel outline-none" />
                  <Tick on={on} small className="pointer-events-none" /><span id={`${id}${prompt.id}`} className="pointer-events-none">{prompt.label}</span>
                </label>
                {on && (
                  <TextArea
                    name={prompt.id} aria-labelledby={`${id}${prompt.id}`} className="mt-2 animate-rise" placeholder={prompt.example} max={PROMPT_MAX} value={text}
                    error={tried ? promptProblem(text) : undefined} onChange={(next) => onChange({ ...all, [prompt.id]: next })}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </Step>
  );
}

/** Why, before the phone itself asks. The real question comes from the browser, and only after a tap. */
export function NotificationsQuestion({ onAllow, onLater, ...step }: Pick<StepProps, "onBack" | "saving" | "progress"> & { onAllow: () => void; onLater: () => void }) {
  return (
    <Step title="Don't miss a match" hint="Get notified about new matches and messages." onContinue={onAllow} label="Turn on notifications" later={{ label: "Not now", onClick: onLater }} {...step}>
      {() => (
        <div aria-hidden="true" className={css.caller}>
          <Image src={homie} alt="" loading="eager" sizes="220px" />
          <span className={css.bubble}><Bell size={36} strokeWidth={2.2} /><i /></span>
        </div>
      )}
    </Step>
  );
}
