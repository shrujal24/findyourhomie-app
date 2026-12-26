"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ClayArt, type ClayArtName } from "@/components/brand/clay-art";
import { ASK, habitOptions } from "@/components/onboarding/quiz";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { HabitId } from "@/lib/habits";
import { saveHabit } from "@/lib/onboarding/actions";
import type { QuickId } from "@/lib/quick-questions";

/** Why it's worth a tap. Each line is something the app really does with the answer. */
const WHY: Record<HabitId, string> = {
  tidiness: "Few things matter more in your match score.",
  bedtime: "So the late-night cooking is a shared hobby.",
  guests: "So your Friday plans suit each other.",
  smoking: "So home feels comfortable for everyone.",
  pets: "Dogs, cats, or just the houseplants?",
  work: "So you know who's home during the day.",
};
const OPENS: Record<Exclude<QuickId, HabitId>, { title: string; why: string; button: string; art: ClayArtName }> = {
  photo: { title: "Put a face to your name", why: "People are choosing who to come home to. Let them see you.", button: "Add a photo", art: "homie" },
  when: { title: "When are you moving?", why: "Homies and owners see your timing next to your name.", button: "Add my move-in date", art: "backpack" },
  "deal-breakers": { title: "Anything you can't live with?", why: "Pick up to three, and we'll hide what clashes.", button: "Pick my deal-breakers", art: "armchair" },
  "about-me": { title: "Say it in your words", why: "One line about you gives people something to say hi about.", button: "Write a line", art: "chaiTwo" },
  food: { title: "What do you eat?", why: "Food counts the most in your match score, along with tidiness.", button: "Pick my food", art: "chai" },
  languages: { title: "Which languages do you speak?", why: "People who share one with you will rank higher.", button: "Pick my languages", art: "chaiTwo" },
};
const THANKS_MS = 1100;

type Props = { id: QuickId; from: "homies" | "rooms"; /** `later` when they chose Not now. */ onClose: (later: boolean) => void };

/** One question, on a card over the deck. A habit is saved with one tap, and the card leaves by itself. */
export function QuickCard({ id, from, onClose }: Props) {
  const card = useRef<HTMLElement>(null), titleId = useId();
  // The swipe buttons switch off underneath, so keyboards and screen readers move here.
  useEffect(() => card.current?.focus({ preventScroll: true }), []);
  return (
    <section ref={card} tabIndex={-1} aria-labelledby={titleId} className="absolute inset-0 z-20 flex animate-lift flex-col overflow-y-auto rounded-card bg-surface p-6 text-center shadow-float outline-none [container-type:size] [@media(max-height:700px)]:p-4">
      {id in OPENS ? <Opens id={id as keyof typeof OPENS} titleId={titleId} from={from} onClose={onClose} /> : <OneTap habit={id as HabitId} titleId={titleId} onClose={onClose} />}
    </section>
  );
}

const Title = ({ id, children }: { id: string; children: string }) => <h2 id={id} className="text-heading leading-tight font-semibold text-balance">{children}</h2>;
const NotNow = ({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) => <button type="button" disabled={disabled} onClick={onClick} className="mx-auto mt-2 min-h-11 [@container(max-height:380px)]:mt-0 shrink-0 rounded-full px-4 font-display font-semibold text-primary transition active:scale-95">Not now</button>;

function Opens({ id, titleId, from, onClose }: { id: keyof typeof OPENS; titleId: string } & Pick<Props, "from" | "onClose">) {
  const { title, why, button, art } = OPENS[id];
  return (
    <div className="my-auto flex w-full max-w-sm flex-col items-center self-center">
      <ClayArt name={art} className="mb-4 size-32 [@container(max-height:440px)]:mb-2 [@container(max-height:440px)]:size-16" />
      <Title id={titleId}>{title}</Title>
      <p className="mt-2 mb-6 text-balance [@container(max-height:440px)]:mb-4 [@container(max-height:440px)]:text-small">{why}</p>
      <Link href={`/onboarding/${id}?from=${from}`} onClick={() => onClose(false)} className={buttonClass({ size: "lg", full: true })}>{button}</Link>
      <NotNow onClick={() => onClose(true)} />
    </div>
  );
}

function OneTap({ habit, titleId, onClose }: { habit: HabitId; titleId: string } & Pick<Props, "onClose">) {
  const [picked, setPicked] = useState<string | null>(null);
  const [state, setState] = useState<"asking" | "saving" | "saved" | "failed">("asking");
  const closing = useRef(onClose);
  useEffect(() => { closing.current = onClose; });
  useEffect(() => {
    if (state !== "saved") return;
    const timer = setTimeout(() => closing.current(false), THANKS_MS);
    return () => clearTimeout(timer);
  }, [state]);
  async function answer(value: string) {
    if (state === "saving" || state === "saved") return;
    setPicked(value);
    setState("saving");
    const { ok } = await saveHabit(habit, value).catch(() => ({ ok: false }));
    setState(ok ? "saved" : "failed");
  }
  const said = state === "saved" ? "Got it. Your matches are updated." : state === "failed" ? "That didn't save. Tap it again." : "One tap. Change it any time in Me.";
  return (
    <div className="my-auto flex w-full max-w-md flex-col self-center">
      <Title id={titleId}>{ASK[habit].title.replace("\n", " ")}</Title>
      <p className="mt-2 text-balance [@container(max-height:380px)]:hidden">{WHY[habit]}</p>
      <div role="group" aria-labelledby={titleId} className="mt-4 grid gap-2 [@container(max-height:380px)]:mt-3 [@container(max-height:380px)]:grid-cols-2">
        {habitOptions(habit).map((o) => {
          const on = picked === o.id && state !== "failed";
          return (
            <button key={o.id} type="button" aria-pressed={on} onClick={() => void answer(o.id)} className={cn("flex min-h-14 items-center gap-4 rounded-panel border-2 px-4 py-1 text-left font-semibold transition duration-fast active:scale-[0.98] [@container(max-height:440px)]:min-h-12 [@container(max-height:380px)]:justify-center [@container(max-height:380px)]:px-2 [@container(max-height:380px)]:text-center [@container(max-height:380px)]:text-small", on ? "border-primary bg-surface-soft" : "border-line bg-surface", picked && !on && state !== "failed" && "opacity-45")}>
              <Image src={o.art} alt="" loading="eager" sizes="44px" className="size-11 shrink-0 object-contain [@container(max-height:440px)]:size-9 [@container(max-height:380px)]:hidden" />{o.label}
            </button>
          );
        })}
      </div>
      <p role="status" className={cn("mt-4 text-small [@container(max-height:380px)]:mt-2", state === "saved" ? "font-semibold text-primary" : state === "failed" ? "text-danger" : "text-ink-soft")}>{said}</p>
      <NotNow disabled={state === "saving" || state === "saved"} onClick={() => onClose(true)} />
    </div>
  );
}
