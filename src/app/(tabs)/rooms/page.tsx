import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { ChaiSketch } from "@/components/brand/chai-sketch";
import { TopBar } from "@/components/shell/top-bar";
import { TryAgain } from "@/components/shell/try-again";
import { EmptyState, Skeleton, SwipeCardSkeleton } from "@/components/ui/feedback";
import { ROOMS } from "@/lib/mock-data";
import { loadRooms } from "@/lib/room-feed";
import { RoomsScreen } from "./rooms-screen";

export const metadata: Metadata = { title: "Rooms" };

export default function RoomsPage() {
  return <Suspense fallback={<Waiting />}><Deck /></Suspense>;
}

async function Deck() {
  await connection();
  const feed = await loadRooms();
  if (!("problem" in feed) && feed.needed) redirect(`${feed.needed}?from=rooms`);
  if (!("problem" in feed)) return <RoomsScreen rooms={feed.rooms} mine={feed.mine} ask={feed.ask} />;
  // A failed read says so. Showing sample rooms here could pass them off as real.
  if (feed.problem === "unavailable") return <Frame><div className="clear-space mx-auto w-full max-w-105"><EmptyState art={<ChaiSketch still className="w-52" />} title="We couldn't load rooms" body="Check your connection and try again." action={<TryAgain />} /></div></Frame>;
  return <RoomsScreen rooms={ROOMS} />;
}

/** The shape of the deck, so nothing moves when it arrives. */
function Waiting() {
  return (
    <Frame>
      <div className="flex min-h-0 flex-1 justify-center gap-6 pt-1 lg:pb-6">
      <div className="flex min-h-0 w-full max-w-105 flex-col lg:max-h-190 lg:min-w-0 lg:max-w-none lg:flex-1 xl:flex-[1.6]">
        <div className="min-h-0 flex-1"><SwipeCardSkeleton text="Finding rooms near you..." /></div>
        <div aria-hidden="true" className="flex shrink-0 justify-center gap-3 pt-6 pb-4"><Skeleton className="size-12 rounded-full" /><Skeleton className="h-14 w-25 rounded-full" /><Skeleton className="h-14 w-32 rounded-full" /></div>
      </div>
      <Skeleton className="hidden h-100 w-85 shrink-0 rounded-card lg:block xl:w-auto xl:flex-1" />
      </div>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[calc(100dvh-var(--nav-space))] flex-col overflow-x-clip lg:h-dvh">
      <div className="mx-auto flex min-h-0 w-full max-w-400 flex-1 flex-col"><TopBar title="Rooms" search={<Skeleton className="h-10 w-full rounded-full" />} /><Skeleton className="mx-(--gutter) mb-3 h-9 rounded-full" /><div className="flex min-h-0 flex-1 flex-col px-(--gutter)">{children}</div></div>
    </div>
  );
}
