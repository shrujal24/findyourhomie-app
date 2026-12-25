"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/fields";
import { askForHelp } from "@/lib/account-actions";

const PROBLEMS = { too_many: "You've sent us a lot today. We'll read them all. Try again tomorrow.", signed_out: "You've been signed out. Log in to send this.", failed: "That didn't send. Check your connection and try again." };

export function HelpForm({ label = "Your message", placeholder = "What's going on?" }: { label?: string; placeholder?: string }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | keyof typeof PROBLEMS>("idle");
  if (state === "sent") return <p role="status" className="rounded-panel bg-surface-soft p-4">Got it, thank you. We&apos;ll answer by email.</p>;
  return (
    <form onSubmit={async (e) => { e.preventDefault(); if (!text.trim() || state === "busy") return; setState("busy"); setState(await askForHelp(text).catch(() => "failed" as const)); }}>
      <TextArea aria-label={label} placeholder={placeholder} rows={4} value={text} onChange={setText} max={1000} />
      <Button type="submit" className="mt-3" loading={state === "busy"} disabled={!text.trim()}>Send</Button>
      {state !== "idle" && state !== "busy" && <p role="alert" className="mt-3 text-small text-danger">{PROBLEMS[state]}</p>}
    </form>
  );
}
