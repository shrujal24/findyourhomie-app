"use client";

import { CircleCheck, CircleHelp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/fields";
import { money } from "@/lib/filters";
import { areaOf } from "@/lib/places";
import { POST_MAX, readPost, type PostRead } from "@/lib/read-post";
import { FEATURES, kindOf, RULES, STAY_NAMES, stepsFor, wrongIn, type RoomDraft } from "@/lib/rooms";
import { monthDay } from "@/lib/said";

type Props = { open: boolean; onClose: () => void; /** The draft with these answers in it. */ fill: (read: PostRead) => RoomDraft; onUse: (read: PostRead) => void };

/** Paste a WhatsApp or Facebook post, see what we understood, and carry on with only what's missing. */
export function PastePost({ open, onClose, fill, onUse }: Props) {
  const [text, setText] = useState(""), [read, setRead] = useState<PostRead | null>(null), [problem, setProblem] = useState<string>();
  const body = useRef<HTMLDivElement>(null);
  // The button they pressed is gone, so keyboards and screen readers start at the result.
  useEffect(() => { if (read) body.current?.focus(); }, [read]);

  function look() {
    const words = text.trim();
    if (!words) return setProblem("Paste your post first.");
    if (/^https?:\/\/\S+$/.test(words)) return setProblem("That's a link. Open the post, copy its words, and paste those.");
    const got = readPost(words);
    if (!got) return setProblem("We couldn't find a room in that. Check the words, or fill it in yourself.");
    setProblem(undefined); setRead(got);
  }
  const draft = read && fill(read);
  return (
    <BottomSheet
      open={open} onClose={onClose} title={read ? "Here's what we found" : "Paste your post"}
      footer={read ? <div className="flex gap-3"><Button variant="secondary" className="flex-1" onClick={() => setRead(null)}>Change text</Button><Button className="flex-1" onClick={() => { onUse(read); setRead(null); setText(""); }}>Use this</Button></div> : <Button full onClick={look}>Fill in my listing</Button>}
    >
      {read && draft ? (
        <div ref={body} tabIndex={-1} className="space-y-6 outline-none">
          <dl className="space-y-3">{foundIn(read).map(([label, value]) => <div key={label} className="flex gap-3"><CircleCheck size={21} className="mt-1 shrink-0 text-primary" aria-hidden="true" /><div className="min-w-0"><dt className="text-small text-ink-soft">{label}</dt><dd className="font-semibold break-words">{value}</dd></div></div>)}</dl>
          <section className="rounded-panel bg-surface-warm p-4">
            <h3 className="font-semibold">Next, we&apos;ll ask about</h3>
            <ul className="mt-2 space-y-1">{missing(draft, read).map((m) => <li key={m} className="flex items-center gap-2"><CircleHelp size={18} className="shrink-0 text-primary" aria-hidden="true" />{m}</li>)}</ul>
          </section>
          {read.left.length > 0 && <div className="space-y-2 text-small text-ink-soft">{read.left.map((l) => <p key={l}>{l === "contact" ? "We left out phone numbers, links and the exact address. You can share those in a chat." : "We left out the words about who can apply. Listings here are open to everyone, whatever their background."}</p>)}</div>}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-ink-soft">Copy your room post from WhatsApp, Facebook or anywhere else. We&apos;ll fill in what we can and ask about the rest.</p>
          <TextArea aria-label="Your post" rows={8} placeholder={"Private room in Brampton, $750 with utilities.\nFree from Feb 1. Laundry and parking…"} value={text} onChange={(t) => { setText(t); setProblem(undefined); }} max={POST_MAX} error={problem} />
        </div>
      )}
    </BottomSheet>
  );
}

const names = (known: readonly { id: string; label: string }[], ids?: string[]) => known.filter((k) => ids?.includes(k.id)).map((k) => k.label).join(", ");
function foundIn({ found: f }: PostRead): [string, string][] {
  const free = f.moving?.when === "soon" ? "Now" : f.moving?.when === "flexible" ? "Flexible" : f.moving?.date ? `From ${monthDay(f.moving.date)}, ${f.moving.date.slice(0, 4)}` : "";
  const all: [string, string | undefined | null | false][] = [
    ["Kind of place", f.kind && kindOf(f.kind)?.label], ["Where", [f.area, areaOf(f.city)?.name].filter(Boolean).join(", ")], ["Rent a month", f.price ? `${money(f.price)}${f.utilities ? ", utilities included" : ""}` : f.utilities && "Utilities included"],
    ["Deposit", f.deposit !== undefined && (f.deposit ? money(f.deposit) : "None")], ["Free", free], ["Length of stay", f.moving?.stay ? STAY_NAMES[f.moving.stay] : ""], ["Transit", f.transit], ["Included", names(FEATURES, f.features)], ["House rules", names(RULES, f.rules)],
    ["People living there", f.people ? String(f.people) : ""], ["Description", f.about && "Your own words"],
  ];
  return all.filter((row): row is [string, string] => Boolean(row[1]));
}
/** In the order the steps come. Photos can't be copied from a chat, so they are always there. */
function missing(d: RoomDraft, { asks }: PostRead) {
  const steps = stepsFor(d.kind), list: string[] = [];
  if (!d.kind) list.push("What kind of place it is");
  if (!d.city) list.push("The city"); else if (asks.place) list.push(`If it's in ${areaOf(d.city)!.name}`);
  if (!d.price) list.push("The rent");
  if (asks.details && d.price) list.push("What the rent covers");
  else if (asks.details?.includes("bills")) list.push("Which bills are included");
  if (!d.moving.when) list.push("When it's free");
  if (!d.moving.stay) list.push("Length of stay");
  if (wrongIn("photos", d)) list.push("Photos");
  if (steps.includes("household") && !d.people) list.push("Who lives there");
  return list;
}
