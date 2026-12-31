"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { dropRequest, syncChats, useChats } from "@/components/chat/store";
import { offerPush } from "@/components/pwa/push";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { PillChoice } from "@/components/ui/chips";
import { TextArea } from "@/components/ui/fields";
import { useToast } from "@/components/ui/toast";
import { saveWhen } from "@/lib/onboarding/actions";
import { promptProblem } from "@/lib/onboarding/questions";
import { requestRoom, withdrawRequest } from "@/lib/room-actions";
import { isWhole, NOTE_MAX, type AskResult } from "@/lib/rooms";
import type { Room } from "@/lib/types";
import { useLast } from "@/lib/use-last";

const PROBLEMS: Partial<Record<AskResult, string>> = {
  gone: "This room isn't open any more.",
  later: "You asked about this room recently. You can ask again after 30 days.",
  too_many: "That's 15 rooms today, which is the most you can ask about. Try again tomorrow.",
  signed_out: "You've been signed out. Log in to ask about rooms.",
};

type Props = {
  room: Room | null;
  /** They haven't said when they want to move. This is when it matters, so we ask here. */
  askWhen?: boolean;
  /** `sent` is false when they changed their mind, or it couldn't be sent. `gone` when it never can be. */
  onDone: (answer: { sent: boolean; gone?: boolean }) => void;
  /** Runs once a sent request is taken back. */
  onBack?: () => void;
};

/** Sends a room request, with a few words if they like. */
export function RequestSheet({ room, askWhen = false, onDone, onBack }: Props) {
  const toast = useToast(), router = useRouter(), takeBack = useTakeBack();
  const shown = useLast(room);
  const [note, setNote] = useState(""), [when, setWhen] = useState<"" | "soon" | "flexible">("");
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState<string>();
  const [about, setAbout] = useState(room?.id);
  if (room && room.id !== about) { setAbout(room.id); setNote(""); setTrouble(undefined); }
  const contact = promptProblem(note);

  async function send() {
    if (!room || contact) return;
    setBusy(true);
    // Useful to the owner, but never a reason to stop the request.
    if (askWhen && when) await saveWhen("when", when, "", "unsure").catch(() => {});
    const answer = await requestRoom(room.id, note).catch(() => "failed" as const);
    setBusy(false);
    if (answer === "sent") {
      onDone({ sent: true });
      setNote("");
      offerPush();
      void syncChats();
      toast({ tone: "success", text: `Request sent. ${room.owner?.name ?? "The owner"} has 48 hours to answer.`, action: { label: "Undo", onClick: () => void takeBack(room.id).then((ok) => { if (ok) onBack?.(); }) } });
    } else if (answer === "profile") {
      onDone({ sent: false });
      toast({ text: "Add your name and birthday first, so the owner knows who's asking.", action: { label: "Add", onClick: () => router.push("/onboarding/about?from=rooms") } });
    } else if (answer === "gone" || answer === "later") {
      onDone({ sent: false, gone: true });
      toast({ text: PROBLEMS[answer]! });
    } else setTrouble(PROBLEMS[answer] ?? (navigator.onLine ? "That didn't send. Please try again." : "You're offline. Check your connection and try again."));
  }

  return (
    <BottomSheet open={room !== null} onClose={() => { if (!busy) onDone({ sent: false }); }} title="Ask about this room" footer={<Button full loading={busy} disabled={Boolean(contact)} onClick={() => void send()}>Send request</Button>}>
      {shown && (
        <div className="space-y-4">
          <p><strong className="font-semibold">{shown.title}</strong><br /><span className="text-ink-soft">{isWhole(shown) ? "The owner sees your first name, photo, budget and move-in date, but not your age or how you live." : "The owner sees your profile, the same way other homies do."} They have 48 hours to answer.</span></p>
          {askWhen && <PillChoice legend="When do you want to move?" hint="Optional. It helps the owner plan." options={[{ value: "soon", label: "As soon as possible" }, { value: "flexible", label: "I'm flexible" }]} value={when} onChange={(v) => setWhen(v as typeof when)} />}
          <TextArea aria-label="A few words to the owner. You can leave this empty." placeholder="Say hi, and why it fits (optional)" rows={3} value={note} onChange={setNote} max={NOTE_MAX} error={contact} />
          {trouble && <p role="alert" className="text-small text-danger">{trouble}</p>}
        </div>
      )}
    </BottomSheet>
  );
}

/** Takes a request back, while the owner hasn't answered. True when that worked. */
export function useTakeBack() {
  const toast = useToast();
  const { sent } = useChats();
  return async (room: string) => {
    const answer = await withdrawRequest(room).catch(() => "failed" as const);
    if (answer === "done") { const mine = sent.find((s) => s.room.id === room && s.status === "pending"); if (mine) dropRequest(mine.id); }
    void syncChats();
    if (answer === "late") toast({ text: "The owner has already answered. Look in Chats." });
    if (answer === "failed") toast({ tone: "error", text: "We couldn't take that back. Check your connection and try again." });
    return answer === "done";
  };
}
