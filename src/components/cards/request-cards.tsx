"use client";

import Link from "next/link";
import { useState } from "react";
import { celebrate, dropRequest, syncChats } from "@/components/chat/store";
import { useTakeBack } from "@/components/rooms/ask";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClass } from "@/components/ui/button";
import { LifestyleChips } from "@/components/ui/chips";
import { Countdown } from "@/components/ui/countdown";
import { Photo } from "@/components/ui/photo";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { compare, money, nameAge } from "@/lib/filters";
import type { LifestyleId } from "@/lib/lifestyle";
import { answerRequest } from "@/lib/room-actions";
import { DURATION } from "@/lib/tokens";
import type { IncomingRequest, SentRequest } from "@/lib/types";
import { SampleTag, Verified } from "./homie-cards";
import { HomiePage } from "./homie-page";
import { NoRoomPhoto } from "./room-cards";

/** `mine` is my own lifestyle, to show what we share. */
export function IncomingRequestCard({ request, mine }: { request: IncomingRequest; mine?: LifestyleId[] }) {
  const toast = useToast();
  const [busy, setBusy] = useState<"yes" | "no" | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [profile, setProfile] = useState(false);
  const { homie } = request, shared = compare(homie.lifestyle, mine).shared;

  async function answer(yes: boolean) {
    if (homie.sample) return toast({ text: "This is a sample, so nothing was sent." });
    setBusy(yes ? "yes" : "no");
    const { result, ...rest } = await answerRequest(request.id, yes).catch(() => ({ result: "failed" }) as const);
    if (result === "failed") { setBusy(null); return toast({ tone: "error", text: "That didn't send. Check your connection and try again." }); }
    if (result === "accepted" && "match" in rest) celebrate({ homie, chat: `/chats/${rest.match}`, room: { title: request.listing, mine: true } });
    // The card slips away first, so the ones below don't jump up under a finger.
    setLeaving(true);
    await new Promise((done) => setTimeout(done, DURATION.fast));
    dropRequest(request.id);
    void syncChats();
    if (result === "accepted") return;
    toast({ text: result === "gone" ? "That request has closed." : `Declined. We'll let ${homie.name} know kindly.` });
  }

  const facts = [homie.budget && `${money(homie.budget[0])} to ${money(homie.budget[1])}`, homie.moveIn].filter(Boolean);
  return (
    <article className={cn("rounded-card bg-surface p-4 shadow-card transition duration-fast", leaving && "scale-95 opacity-0")}>
      <div className="relative flex items-center gap-3 rounded-panel">
        <Avatar person={homie} size={56} />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1 text-lead leading-tight font-semibold"><span className="truncate">{nameAge(homie)}</span>{homie.verified && <Verified />}{homie.sample && <SampleTag />}</h3>
          {facts.map((f) => <p key={f} className="text-small text-ink-soft">{f}</p>)}
        </div>
        <button type="button" onClick={() => setProfile(true)} aria-label={`See ${homie.name}'s profile`} className="absolute inset-0 rounded-panel" />
      </div>
      <p className="mt-3 text-small text-ink-soft">For {request.listing}</p>
      {request.note && <p className="mt-2 rounded-control bg-surface-soft px-4 py-2 text-small break-words">{request.note}</p>}
      {shared.length > 0 && <LifestyleChips ids={shared} shared size="sm" max={3} className="mt-3 gap-2" />}
      <div className="mt-4"><Countdown time={request.time} /></div>
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" full loading={busy === "no"} disabled={busy !== null} onClick={() => void answer(false)} aria-label={`Decline ${homie.name}`}>Decline</Button>
        <Button full loading={busy === "yes"} disabled={busy !== null} onClick={() => void answer(true)} aria-label={`Accept ${homie.name}`}>Accept</Button>
      </div>
      <HomiePage open={profile} onClose={() => setProfile(false)} homie={homie} mine={mine} />
    </article>
  );
}

export function SentRequestRow({ request }: { request: SentRequest }) {
  const { room, status, time, chat } = request, takeBack = useTakeBack();
  const [busy, setBusy] = useState(false);
  return (
    <article className="flex gap-4 rounded-card bg-surface p-3 shadow-card">
      <Photo alwaysFill photo={room.photo} alt="" sizes="84px" className="size-21 shrink-0 rounded-panel" fallback={<NoRoomPhoto room={room} />} />
      <div className="min-w-0 flex-1 self-center pr-1">
        <h3 className="flex items-center gap-2 font-sans text-body font-semibold"><span className="truncate">{room.title}</span>{room.sample && <SampleTag />}</h3>
        <p className="mb-2 truncate text-small text-ink-soft">{money(room.price)}, {room.area}</p>
        {status === "pending" && <Countdown time={time} />}
        {status === "pending" && !room.sample && <Button variant="ghost" className="-ml-4 px-4 text-small text-primary" loading={busy} onClick={async () => { setBusy(true); if (!(await takeBack(room.id))) setBusy(false); }}>Take it back</Button>}
        {status === "accepted" && (chat ? <Link href={`/chats/${chat}`} className={buttonClass()}>Accepted, say hi</Link> : <p className="w-fit rounded-full bg-sage px-3 py-1 text-small font-semibold">Accepted, say hi</p>)}
        {status === "closed" && <p className="w-fit rounded-full bg-surface-warm px-3 py-1 text-small font-semibold">Not a fit this time</p>}
      </div>
    </article>
  );
}

/** Requests to answer, then the rooms I asked about. */
export function RoomRequests({ incoming, sent, mine }: { incoming: IncomingRequest[]; sent: SentRequest[]; mine?: LifestyleId[] }) {
  return (
    <>
      {incoming.length > 0 && (
        <section className="mt-6">
          <h2 className="text-lead font-semibold">Waiting for your answer</h2>
          <p className="mb-3 text-small text-ink-soft">Requests close after 48 hours.</p>
          <ul className="stagger space-y-4">{incoming.map((r) => <li key={r.id}><IncomingRequestCard request={r} mine={mine} /></li>)}</ul>
        </section>
      )}
      {sent.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lead font-semibold">Rooms you asked about</h2>
          <ul className="stagger space-y-3">{sent.map((r) => <li key={r.id}><SentRequestRow request={r} /></li>)}</ul>
        </section>
      )}
    </>
  );
}
