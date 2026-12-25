"use client";

import { ArrowLeft, BedDouble, ChevronDown, ChevronRight, CloudOff, EllipsisVertical, MessageCircle, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { HomieDetails, SampleTag } from "@/components/cards/homie-cards";
import { Avatar } from "@/components/ui/avatar";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass, IconButton } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { useToast } from "@/components/ui/toast";
import type { Match } from "@/lib/chat";
import { compare, money, nameAge } from "@/lib/filters";
import { icebreakers, roomQuestions } from "@/lib/icebreakers";
import { sampleChat, type SampleChat } from "@/lib/sample-chats";
import type { Homie } from "@/lib/types";
import { useLast } from "@/lib/use-last";
import { Bubbles } from "./bubbles";
import { ChatList } from "./chat-list";
import { Composer } from "./composer";
import { SafetySheet } from "./safety-sheet";
import { draftFor, dropMatch, forgetUnsent, keepDraft, markRead, openChat, pullChat, pullEarlier, sendAgain, sendTo, syncChats, useChats, type Bubble } from "./store";
import { useScreen } from "./use-screen";

const POLL_MS = 3_000;
const SLOWEST_MS = 30_000;
/** This close to the end counts as reading the newest message. */
const NEAR_END = 80;

export function Conversation({ id }: { id: string }) {
  const { status, matches } = useChats();
  const sample = sampleChat(id), match = matches.find((m) => m.id === id);
  // A brand-new match may not be in the list yet, so look once more before saying it has gone.
  const [looked, setLooked] = useState(false);
  useEffect(() => {
    if (sample || match || status !== "ready" || looked) return;
    let here = true;
    void syncChats().then(() => { if (here) setLooked(true); });
    return () => { here = false; };
  }, [sample, match, status, looked]);

  if (sample) return <Panel id={id} kind={sample.kind}><SampleTalk chat={sample} /></Panel>;
  if (match) return <Panel id={id} kind={match.room ? "room" : "homie"}><Talk match={match} /></Panel>;
  if (status === "visitor") return <Notice title="Log in to see this chat" body="Your chats are only for you and the homie you matched with." action={<Link href="/log-in" className={buttonClass()}>Log in</Link>} />;
  if (status === "failed") return <Notice icon={CloudOff} title="We couldn't load this chat" body="Check your connection and try again." action={<Again />} />;
  if (status === "loading" || !looked) return <ConversationSkeleton />;
  return <Notice title="This chat has ended" body="One of you unmatched, or the account is gone. Your other chats are safe." action={<Link href="/chats" className={buttonClass()}>Back to chats</Link>} />;
}

function Again() {
  const [trying, setTrying] = useState(false);
  return <Button variant="secondary" loading={trying} onClick={async () => { setTrying(true); await syncChats(); setTrying(false); }}>Try again</Button>;
}

/** Fills the screen on phones, above the keyboard. Sits beside the list from 1280px. */
function Panel({ children, id, kind = "homie" }: { children: ReactNode; id?: string; kind?: "homie" | "room" }) {
  const ref = useRef<HTMLDivElement>(null);
  useScreen(ref);
  return (
    <div className="xl:flex">
      {id && (
        <aside aria-label="Your chats" className="sticky top-0 hidden h-dvh w-95 shrink-0 overflow-y-auto border-r border-line px-6 pt-6 pb-6 xl:block">
          <h2 className="mb-4 text-heading font-semibold">Chats</h2>
          <ChatList kind={kind} current={id} />
        </aside>
      )}
      <div ref={ref} className="fixed inset-x-0 top-0 z-40 flex h-(--view-h,100dvh) translate-y-(--view-y,0px) flex-col bg-canvas lg:static lg:z-auto lg:h-dvh lg:translate-y-0 xl:min-w-0 xl:flex-1">{children}</div>
    </div>
  );
}

const BackLink = () => <Link href="/chats" aria-label="Back to chats" className="grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-surface-soft active:scale-90 xl:hidden"><ArrowLeft size={24} aria-hidden="true" /></Link>;
const HEADER = "flex shrink-0 items-center gap-2 border-b border-line bg-surface px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 lg:px-6 lg:pt-4 lg:pb-3";

function Header({ homie, onProfile, onMore }: { homie: Homie; onProfile: () => void; onMore?: () => void }) {
  return (
    <header className={HEADER}>
      <BackLink />
      <h1 className="min-w-0 flex-1">
        <button type="button" onClick={onProfile} aria-label={`${homie.name}, see profile`} className="flex min-h-11 max-w-full items-center gap-3 rounded-full pr-4 text-left transition active:opacity-70">
          <Avatar person={homie} size={40} />
          <span className="truncate text-title font-semibold">{homie.name}</span>
          {homie.sample && <SampleTag />}
        </button>
      </h1>
      {onMore && <IconButton label="Unmatch, block or report" tone="soft" onClick={onMore}><EllipsisVertical size={21} aria-hidden="true" /></IconButton>}
    </header>
  );
}

function Notice({ title, body, action, icon = MessageCircle }: { title: string; body: string; action: ReactNode; icon?: typeof MessageCircle }) {
  return <Panel><header className={HEADER}><BackLink /></header><div className="grid flex-1 place-items-center"><EmptyState icon={icon} title={title} body={body} action={action} /></div></Panel>;
}

export function ConversationSkeleton() {
  return (
    <Panel>
      <header className={HEADER}><BackLink /><Skeleton className="size-10 rounded-full" /><Skeleton className="h-6 w-28" /></header>
      <Waiting />
    </Panel>
  );
}
const Waiting = () => (
  <div role="status" aria-label="Loading chat" className="flex flex-1 flex-col justify-end gap-3 p-4">
    <Skeleton className="h-11 w-48 rounded-panel" /><Skeleton className="h-11 w-56 self-end rounded-panel" /><Skeleton className="h-11 w-40 rounded-panel" />
  </div>
);

function SafetyTips() {
  return (
    <div className="mx-auto mb-6 flex max-w-100 items-start gap-3 rounded-panel bg-surface-soft p-4 text-small">
      <ShieldCheck size={22} className="shrink-0 text-primary" aria-hidden="true" />
      <p><strong className="font-semibold">Stay safe.</strong> Meet somewhere public first, never pay before you&apos;ve seen the place, and share your number or address only when you&apos;re ready.</p>
    </div>
  );
}

function Talk({ match }: { match: Match }) {
  const { id, homie, room } = match;
  const { threads: { [id]: thread }, mine } = useChats();
  const toast = useToast();
  const router = useRouter();
  const [text, setText] = useState(() => draftFor(id));
  const [sheet, setSheet] = useState<"profile" | "safety" | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const shown = useLast(photo);
  const [trouble, setTrouble] = useState(false);
  const [behind, setBehind] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  /** Whether the newest message is in view, so new ones should follow. */
  const atEnd = useRef(true);
  /** I unmatched or blocked. The chat goes once this page has, so "has ended" never flashes by. */
  const left = useRef(false);

  // Asks for new messages every few seconds while the chat is on screen, and less often while there is no connection.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined, stopped = false, misses = 0;
    async function ask() {
      clearTimeout(timer);
      if (left.current) return;
      if (document.hidden) return openChat(null);
      openChat(id);
      const answer = await pullChat(id);
      if (stopped || answer === "ended") return;
      misses = answer === "ok" ? 0 : misses + 1;
      setTrouble(misses > 1);
      if (document.hidden) return;
      markRead(id);
      clearTimeout(timer);
      timer = setTimeout(ask, Math.min(SLOWEST_MS, POLL_MS * 2 ** misses));
    }
    void ask();
    document.addEventListener("visibilitychange", ask);
    addEventListener("online", ask);
    return () => { stopped = true; clearTimeout(timer); openChat(null); if (left.current) dropMatch(id); document.removeEventListener("visibilitychange", ask); removeEventListener("online", ask); };
  }, [id]);

  const bubbles = thread?.bubbles, first = bubbles?.[0]?.id, newest = bubbles?.at(-1);
  const toEnd = useCallback((smooth = false) => {
    const el = list.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant" });
  }, []);

  // Earlier messages arrive above, so hold on to the same spot. New ones arrive below, so follow them if they were in view.
  const was = useRef<{ first?: string; last?: string; height: number }>({ height: 0 });
  useLayoutEffect(() => {
    const el = list.current;
    // An empty chat starts at the top, with the safety tips.
    if (!el || !newest) return;
    const { first: oldFirst, last, height } = was.current;
    if (oldFirst && oldFirst !== first && last === newest?.id) el.scrollTop += el.scrollHeight - height;
    else if (last !== newest?.id && last !== undefined && !atEnd.current) { if (newest?.mine) toEnd(); else setBehind(true); }
    else if (atEnd.current) toEnd();
    was.current = { first, last: newest?.id, height: el.scrollHeight };
  }, [bubbles, first, newest, toEnd]);
  // The keyboard, or a longer message box, makes the list shorter.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const watch = new ResizeObserver(() => { if (atEnd.current && was.current.last) toEnd(); });
    watch.observe(el);
    return () => watch.disconnect();
  }, [toEnd]);

  async function earlier() {
    setLoadingMore(true);
    if (!(await pullEarlier(id))) toast({ tone: "error", text: "We couldn't load earlier messages. Try again." });
    setLoadingMore(false);
  }
  function onScroll() {
    const el = list.current!;
    atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END;
    if (atEnd.current) setBehind(false);
    if (el.scrollTop < 200 && thread?.more && !loadingMore) void earlier();
  }
  const write = (value: string) => { setText(value); keepDraft(id, value); };

  async function after(sending: ReturnType<typeof sendTo>) {
    const answer = await sending;
    if (answer === "unreadable") toast({ tone: "error", text: "We couldn't open that photo. Try a different one." });
    if (answer === "too_many") toast({ tone: "error", text: "That's a lot of messages at once. Wait a minute, then try again." });
    if (answer === "signed_out") toast({ tone: "error", text: "You've been signed out. Log in to keep chatting." });
  }
  function send() {
    const words = text.trim();
    write("");
    atEnd.current = true;
    void after(sendTo(id, { text: words }));
  }

  const empty = bubbles?.length === 0;
  return (
    <>
      <Header homie={homie} onProfile={() => setSheet("profile")} onMore={() => setSheet("safety")} />
      {room && (
        <Link href={room.mine ? "/me/listings" : `/r/${room.id}`} className="flex min-h-12 shrink-0 items-center gap-3 border-b border-line bg-surface-soft px-4 text-small transition active:opacity-70 lg:px-6">
          <BedDouble size={19} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate"><strong className="font-semibold">{room.title}</strong>, {money(room.price)}</span>
          <ChevronRight size={18} className="shrink-0 text-ink-soft" aria-hidden="true" />
        </Link>
      )}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={list} onScroll={onScroll} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-4 [overflow-anchor:none] lg:px-6">
          {!bubbles ? (trouble ? <div className="m-auto"><EmptyState icon={CloudOff} title="We couldn't load this chat" body="We'll keep trying. Check your connection." /></div> : <Waiting />) : (
            <>
              {thread.more ? <p className="py-3 text-center text-small text-ink-soft">{loadingMore ? "Loading earlier messages…" : <button type="button" onClick={() => void earlier()} className="min-h-11 font-semibold text-primary">Earlier messages</button>}</p> : <SafetyTips />}
              {empty && (
                <div className="my-auto flex flex-col items-center py-6 text-center">
                  <Avatar person={homie} size={96} />
                  <h2 className="mt-4 text-heading font-semibold">Say hi to {homie.name}</h2>
                  <p className="mt-1 mb-6 text-ink-soft">Not sure how to start? Try one of these.</p>
                  <ul className="flex flex-col items-center gap-2">
                    {(room ? roomQuestions(room.mine) : icebreakers(compare(homie.lifestyle, mine).shared)).map((line) => (
                      <li key={line}><button type="button" onClick={() => { write(line); box.current?.focus(); }} className="min-h-11 rounded-panel border-2 border-line bg-surface px-4 py-2 font-semibold transition hover:border-primary active:scale-[0.97]">{line}</button></li>
                    ))}
                  </ul>
                </div>
              )}
              <ol role="log" aria-label={`Chat with ${homie.name}`} className="mt-auto pb-1">
                <Bubbles bubbles={bubbles} onPhoto={setPhoto} onRetry={(b) => void after(sendAgain(id, b))} onRemove={(b) => forgetUnsent(id, b)} />
              </ol>
            </>
          )}
        </div>
        {behind && <button type="button" onClick={() => { atEnd.current = true; setBehind(false); toEnd(true); }} className="absolute bottom-3 left-1/2 flex min-h-11 -translate-x-1/2 animate-rise items-center gap-1 rounded-full bg-ink px-4 font-display font-semibold text-surface shadow-float">New message<ChevronDown size={18} aria-hidden="true" /></button>}
      </div>
      {trouble && bubbles && <p role="status" className="shrink-0 bg-surface-warm px-4 py-2 text-center text-small">No connection. We&apos;ll keep trying.</p>}
      <Composer name={homie.name} text={text} onText={write} onSend={send} boxRef={box} onPhoto={(file) => { atEnd.current = true; void after(sendTo(id, { photo: file })); }} />

      <BottomSheet open={sheet === "profile"} onClose={() => setSheet(null)} title={nameAge(homie)}>
        <HomieDetails homie={homie} mine={mine} />
        <div className="mt-4 text-center"><Button variant="ghost" onClick={() => setSheet("safety")}>Unmatch, block or report</Button></div>
      </BottomSheet>
      <SafetySheet open={sheet === "safety"} onClose={() => setSheet(null)} person={homie} match={id} onGone={() => { left.current = true; router.replace("/chats"); }} />
      <PhotoSheet src={shown} open={photo !== null} onClose={() => setPhoto(null)} />
    </>
  );
}

function PhotoSheet({ src, open, onClose }: { src: string | null; open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Photo">
      {/* eslint-disable-next-line @next/next/no-img-element -- private, and its shape isn't known beforehand. */}
      {src && <img src={src} alt="" className="mx-auto max-h-[65dvh] rounded-control object-contain" />}
    </BottomSheet>
  );
}

function SampleTalk({ chat: { homie, lines } }: { chat: SampleChat }) {
  const [profile, setProfile] = useState(false);
  const { status } = useChats();
  const bubbles = lines.map(([mine, text], i): Bubble => ({ id: String(i), seq: i, mine, text, photo: null, at: "" }));
  return (
    <>
      <Header homie={homie} onProfile={() => setProfile(true)} />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pt-4 lg:px-6">
        <SafetyTips />
        {lines.length === 0 && <div className="my-auto flex flex-col items-center py-6 text-center"><Avatar person={homie} size={96} /><h2 className="mt-4 text-heading font-semibold">Say hi to {homie.name}</h2><p className="mt-1 text-ink-soft">A new match looks like this.</p></div>}
        <ol className="mt-auto pb-1"><Bubbles bubbles={bubbles} timeless /></ol>
      </div>
      <div className="shrink-0 border-t border-line bg-surface px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] text-center">
        <p className="mb-3 text-small">This is a sample chat. {homie.name} isn&apos;t a real person.</p>
        <Link href={status === "visitor" ? "/sign-up" : "/homies"} className={buttonClass({ full: true })}>{status === "visitor" ? "Sign up to chat for real" : "Find real homies"}</Link>
      </div>
      <BottomSheet open={profile} onClose={() => setProfile(false)} title={nameAge(homie)}><HomieDetails homie={homie} /></BottomSheet>
    </>
  );
}
