import { CloudOff } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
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
  if (!("problem" in feed)) return <RoomsScreen rooms={feed.rooms} mine={feed.mine} />;
  // A failed read says so. Showing sample rooms here could pass them off as real.
  if (feed.problem === "unavailable") return <Frame><div className="clear-space mx-auto w-full max-w-105"><EmptyState icon={CloudOff} title="We couldn't load rooms" body="Check your connection and try again." action={<TryAgain />} /></div></Frame>;
  return <RoomsScreen rooms={ROOMS} />;
}

/** The shape of the deck, so nothing moves when it arrives. */
function Waiting() {
  return (
    <Frame>
      <div className="mx-auto flex w-full max-w-105 min-h-0 flex-1 flex-col pt-1">
        <div className="min-h-0 flex-1"><SwipeCardSkeleton /></div>
        <div aria-hidden="true" className="flex shrink-0 justify-center gap-3 pt-6 pb-4"><Skeleton className="size-12 rounded-full" /><Skeleton className="h-14 w-25 rounded-full" /><Skeleton className="h-14 w-32 rounded-full" /></div>
      </div>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[calc(100dvh-var(--nav-h)-env(safe-area-inset-bottom))] flex-col overflow-x-clip lg:h-dvh">
      <TopBar title="Rooms" />
      <div className="flex min-h-0 flex-1 flex-col px-(--gutter)">{children}</div>
    </div>
  );
}
