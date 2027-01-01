"use client";

import { Ban, Camera, FileText, HeartHandshake, KeyRound, ListChecks, Mail, Settings2, ShieldCheck, Trash2, UserRound, Users, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { LogOutButton } from "@/components/account/log-out-button";
import { PushRow } from "@/components/pwa/push-row";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/fields";
import { MenuGroup, MenuRow } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { changePassword, deleteAccount } from "@/lib/account-actions";
import { unblockHomie } from "@/lib/chat-actions";
import { EmailSheet } from "./email-sheet";

type Props = { /** Name and date of birth, as they gave them. */ about: string; email: string; /** Signs in with Google only, so there is no password. */ google: boolean; admin: boolean; blocked: { id: string; name: string }[]; status: ReactNode };
type Sheet = "email" | "password" | "blocked" | "delete";

export function Settings({ about, email, google, admin, blocked, status }: Props) {
  const toast = useToast();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [free, setFree] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const left = blocked.filter((b) => !free.includes(b.id)), sure = typed.trim().toUpperCase() === "DELETE";
  const icon = (Icon: LucideIcon) => <Icon size={21} aria-hidden="true" />;
  const offline = () => toast({ tone: "error", text: navigator.onLine ? "That didn't work. Please try again." : "You're offline. Check your connection and try again." });

  async function password() {
    setBusy("password");
    const answer = await changePassword().catch(() => null);
    // A full load, so nothing about this account stays in memory once it is signed out.
    if (answer && "next" in answer) return location.assign(answer.next);
    setBusy(null);
    if (answer?.problem === "too_many") toast({ tone: "error", text: "We've sent a few codes already. Wait a while, then try again." }); else offline();
  }
  async function unblock(id: string, name: string) {
    setBusy(id);
    const ok = await unblockHomie(id).catch(() => false);
    setBusy(null);
    if (!ok) return offline();
    setFree((f) => [...f, id]);
    toast({ text: `${name} is unblocked. You may see each other in the deck again.` });
  }
  async function remove() {
    setBusy("delete");
    const answer = await deleteAccount(typed).catch(() => "failed" as const);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load, so nothing of the old account is left in memory.
    if (answer === "done") return location.assign("/");
    setBusy(null);
    if (answer === "signed_out") toast({ tone: "error", text: "You've been signed out. Log in to delete your account." }); else offline();
  }

  const heading = "mb-2 ml-1 text-lead font-semibold";
  return (
    <div className="space-y-6">
      <section>
        <h2 className={heading}>Personal details</h2>
        <MenuGroup>
          <MenuRow icon={icon(UserRound)} title="Name, birthday and gender" note={about || undefined} href="/onboarding/about?from=settings" />
          <MenuRow icon={icon(Mail)} title="Email" note={email} onClick={() => setSheet("email")} />
          {google
            ? <p className="px-4 py-3 text-small text-ink-soft">You sign in with Google, so there&apos;s no password to change here.</p>
            : <MenuRow icon={icon(KeyRound)} title="Change password" onClick={() => setSheet("password")} />}
        </MenuGroup>
      </section>
      <section>
        <h2 className={heading}>Matching</h2>
        <MenuGroup>
          {status}
          <MenuRow icon={icon(Users)} title="What brings you here" href="/onboarding?from=settings" />
          <MenuRow icon={icon(ListChecks)} title="Deal-breakers" note="Up to three must-haves" href="/onboarding/deal-breakers?from=settings" />
          <MenuRow icon={icon(Camera)} title="Photos" href="/onboarding/photo?from=settings" />
        </MenuGroup>
      </section>
      <section>
        <h2 className={heading}>Notifications</h2>
        <MenuGroup><PushRow /></MenuGroup>
      </section>
      <section>
        <h2 className={heading}>Privacy and safety</h2>
        <MenuGroup>
          <MenuRow icon={icon(Ban)} title="Blocked homies" note={left.length ? `${left.length} blocked` : "Nobody blocked"} onClick={() => setSheet("blocked")} />
          <MenuRow icon={icon(HeartHandshake)} title="Community guidelines" href="/guidelines" />
          <MenuRow icon={icon(ShieldCheck)} title="Privacy policy" href="/privacy" />
          <MenuRow icon={icon(FileText)} title="Terms" href="/terms" />
          {admin && <MenuRow icon={icon(Settings2)} title="Admin" note="Reports, people and listings" href="/admin" />}
        </MenuGroup>
      </section>
      <MenuGroup><MenuRow danger icon={icon(Trash2)} title="Delete my account" onClick={() => { setTyped(""); setSheet("delete"); }} /></MenuGroup>
      <LogOutButton />

      <EmailSheet open={sheet === "email"} onClose={() => setSheet(null)} email={email} google={google} />
      <BottomSheet open={sheet === "password"} onClose={() => setSheet(null)} title="Change password" footer={<Button full loading={busy === "password"} onClick={() => void password()}>Email me a code</Button>}>
        <p>We&apos;ll sign you out here and email a six-digit code to <strong className="break-all">{email}</strong>. Enter it, then choose a new password.</p>
      </BottomSheet>
      <BottomSheet open={sheet === "blocked"} onClose={() => setSheet(null)} title="Blocked homies">
        {left.length === 0 ? <p className="text-ink-soft">You haven&apos;t blocked anyone. You can block someone from their profile or your chat.</p> : (
          <ul className="divide-y divide-line">{left.map((b) => <li key={b.id} className="flex min-h-16 items-center justify-between gap-4"><span className="min-w-0 truncate font-display text-lead font-semibold">{b.name}</span><Button variant="secondary" loading={busy === b.id} disabled={busy !== null} aria-label={`Unblock ${b.name}`} onClick={() => void unblock(b.id, b.name)}>Unblock</Button></li>)}</ul>
        )}
      </BottomSheet>
      <BottomSheet open={sheet === "delete"} onClose={() => { if (busy !== "delete") setSheet(null); }} title="Delete your account?" footer={<Button full loading={busy === "delete"} disabled={!sure} onClick={() => void remove()}>Delete everything</Button>}>
        <div className="space-y-4">
          <p>Your profile, photos, matches, chats, listings and stories go for good. We can&apos;t bring them back.</p>
          <p>Just taking a break? Set your looking status to “Found my homie”, and nobody will see you.</p>
          <TextField label="Type DELETE to confirm" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
        </div>
      </BottomSheet>
    </div>
  );
}
