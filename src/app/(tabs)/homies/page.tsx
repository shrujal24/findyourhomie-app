import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { ChaiSketch } from "@/components/brand/chai-sketch";
import { TopBar } from "@/components/shell/top-bar";
import { TryAgain } from "@/components/shell/try-again";
import { EmptyState, Skeleton, SwipeCardSkeleton } from "@/components/ui/feedback";
import { loadHomies } from "@/lib/homies";
import { samplesForVisitors } from "@/lib/sample-homies";
import { HomiesScreen } from "./homies-screen";

export const metadata: Metadata = { title: "Homies" };

export default function HomiesPage() {
  return <Suspense fallback={<Waiting />}><Deck /></Suspense>;
}

async function Deck() {
  await connection();
  const feed = await loadHomies();
  // Half-finished accounts answer what matching can't work without, then come straight back.
  if (!("problem" in feed) && feed.needed) redirect(`${feed.needed}?from=homies`);
  if (!("problem" in feed)) return <HomiesScreen homies={feed.homies} feed={feed} />;
  // A failed read says so. Showing sample people here could pass them off as real.
  if (feed.problem === "unavailable") return <Frame><div className="clear-space mx-auto w-full max-w-105"><EmptyState art={<ChaiSketch still className="w-52" />} title="We couldn't load your homies" body="Check your connection and try again." action={<TryAgain />} /></div></Frame>;
  return <HomiesScreen homies={samplesForVisitors()} />;
}

/** The shape of the deck, so nothing moves when it arrives. */
function Waiting() {
  return (
    <Frame>
      <div className="mx-auto flex w-full max-w-105 min-h-0 flex-1 flex-col pt-1">
        <Skeleton className="mb-3 h-11 shrink-0 rounded-full xl:hidden [@media(max-height:639px)]:hidden" />
        <div className="min-h-0 flex-1"><SwipeCardSkeleton /></div>
        <div aria-hidden="true" className="flex shrink-0 justify-center gap-3 pt-6 pb-4"><Skeleton className="size-12 rounded-full" /><Skeleton className="h-14 w-25 rounded-full" /><Skeleton className="h-14 w-32 rounded-full" /></div>
      </div>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[calc(100dvh-var(--nav-space))] flex-col overflow-x-clip lg:h-dvh">
      <div className="mx-auto w-full max-w-400"><TopBar title="Homies" search={<Skeleton className="h-10 w-full rounded-full" />} /><Skeleton className="mx-(--gutter) mb-3 h-9 rounded-full" /></div>
      <div className="flex min-h-0 flex-1 flex-col px-(--gutter)">{children}</div>
    </div>
  );
}
