import { House } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PostRoom, WizardSkeleton } from "@/components/rooms/post-room";
import { PageTrouble } from "@/components/shell/page-trouble";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { isId } from "@/lib/chat";
import { getDb } from "@/lib/db";
import { loadAnswers } from "@/lib/onboarding/answers";
import { loadDraft, startFrom } from "@/lib/room-feed";

export const metadata: Metadata = { title: "Post a room", robots: { index: false } };

export default function PostRoomPage({ searchParams }: PageProps<"/post-room">) {
  return <Suspense fallback={<WizardSkeleton />}><Start searchParams={searchParams} /></Suspense>;
}
async function Start({ searchParams }: Pick<PageProps<"/post-room">, "searchParams">) {
  await connection();
  const [{ id }, db] = await Promise.all([searchParams, getDb()]);
  if ("problem" in db) return <Alone><PageTrouble problem={db.problem!} what="and post rooms" /></Alone>;
  if (isId(id)) {
    const draft = await loadDraft(id);
    return draft ? <PostRoom key={id} who={db.userId} start={draft} changing /> : <Alone><EmptyState icon={House} title="We couldn't find that listing" body="It may have been deleted." action={<Link href="/me/listings" className={buttonClass()}>My listings</Link>} /></Alone>;
  }
  const loaded = await loadAnswers(db);
  if ("problem" in loaded) return <Alone><PageTrouble problem="unavailable" what="this page" /></Alone>;
  const { answers } = loaded;
  if (!answers.name || !answers.born) return <Alone><EmptyState icon={House} title="First, a little about you" body="People want to know who's offering the room. Add your name and birthday, then post it." action={<Link href="/onboarding/about?from=post" className={buttonClass()}>Add my basics</Link>} /></Alone>;
  return <PostRoom key={db.userId} who={db.userId} start={startFrom(answers, "")} />;
}
const Alone = ({ children }: { children: React.ReactNode }) => <main className="grid min-h-dvh place-items-center px-(--gutter)">{children}</main>;
