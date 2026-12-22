"use client";

import { RoomArt } from "@/components/brand/room-art";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LifestyleChips } from "@/components/ui/chips";
import { Countdown } from "@/components/ui/countdown";
import { Photo } from "@/components/ui/photo";
import { useToast } from "@/components/ui/toast";
import { compare, money } from "@/lib/filters";
import { homieById, INCOMING_REQUESTS, roomById, SENT_REQUESTS } from "@/lib/mock-data";
import type { IncomingRequest, SentRequest } from "@/lib/types";
import { Verified } from "./homie-cards";
import { MatchBadge } from "./match-badge";

export function IncomingRequestCard({ request }: { request: IncomingRequest }) {
  const toast = useToast();
  const homie = homieById(request.homieId);
  const preview = () => toast({ text: "This is a preview, so nothing was sent." });
  return (
    <article className="rounded-card bg-surface p-4 shadow-card">
      <div className="flex items-center gap-3">
        <Avatar person={homie} size={56} />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1 text-lg leading-tight font-semibold"><span className="truncate">{homie.name}, {homie.age}</span>{homie.verified && <Verified />}</h3>
          <p className="truncate text-[15px] text-ink-soft">{money(homie.budget[0])} to {money(homie.budget[1])}, from {homie.moveIn}</p>
        </div>
        <MatchBadge value={homie.match} size="sm" />
      </div>
      {request.note && <p className="mt-3 rounded-control bg-surface-warm px-3.5 py-2.5 text-[15px]">{request.note}</p>}
      <LifestyleChips ids={compare(homie.lifestyle).shared} shared size="sm" max={3} className="mt-3 gap-1.5" />
      <div className="mt-4"><Countdown minutesLeft={request.minutesLeft} /></div>
      <div className="mt-4 flex gap-2.5">
        <Button variant="secondary" full onClick={preview} aria-label={`Decline ${homie.name}`}>Decline</Button>
        <Button full onClick={preview} aria-label={`Accept ${homie.name}`}>Accept</Button>
      </div>
    </article>
  );
}

export function SentRequestRow({ request }: { request: SentRequest }) {
  const room = roomById(request.roomId);
  return (
    <article className="flex gap-3.5 rounded-card bg-surface p-3 shadow-card">
      <Photo alwaysFill photo={room.photo} alt="" sizes="84px" className="size-21 shrink-0 rounded-panel" fallback={<RoomArt look={room.look} className="size-full" />} />
      <div className="min-w-0 flex-1 self-center pr-1">
        <h3 className="truncate font-sans text-base font-semibold">{room.title}</h3>
        <p className="mb-1.5 truncate text-[15px] text-ink-soft">{money(room.price)}, {room.area}</p>
        {request.status === "pending" && <Countdown minutesLeft={request.minutesLeft} />}
        {request.status === "accepted" && <p className="w-fit rounded-full bg-mint px-3 py-1 text-sm font-semibold">Accepted, say hi</p>}
        {request.status === "closed" && <p className="w-fit rounded-full bg-surface-warm px-3 py-1 text-sm font-semibold">Not a fit this time</p>}
      </div>
    </article>
  );
}

export function SentRequests() {
  return <ul className="space-y-3">{SENT_REQUESTS.map((r) => <li key={r.id}><SentRequestRow request={r} /></li>)}</ul>;
}

export function RoomRequests() {
  return (
    <>
      <section className="mt-6">
        <h2 className="text-lg font-semibold">Waiting for your answer</h2>
        <p className="mb-3 text-[15px] text-ink-soft">For {INCOMING_REQUESTS[0].listing}. Requests close after 48 hours.</p>
        <ul className="space-y-4">{INCOMING_REQUESTS.map((r) => <li key={r.id}><IncomingRequestCard request={r} /></li>)}</ul>
      </section>
      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Rooms you asked about</h2>
        <SentRequests />
      </section>
    </>
  );
}
