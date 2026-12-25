import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { ClayArt } from "@/components/brand/clay-art";
import { PageTrouble } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { isId } from "@/lib/chat";
import { money } from "@/lib/filters";
import { loadRoom } from "@/lib/room-feed";
import { siteUrl } from "@/lib/site";
import { RoomPageView } from "./room-page";

type Props = Pick<PageProps<"/r/[id]">, "params">;
/** Read once for the page and its preview card. */
const roomOnce = cache(async (id: string) => { await connection(); return isId(id) ? loadRoom(id) : null; });

/** The card people see when the link is shared. Only what the listing itself says. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await roomOnce((await params).id), robots = { index: false };
  if (!page || "problem" in page) return { title: "Room", robots };
  const { room } = page, title = `${room.title}, ${money(room.price)} a month`, description = `${room.type} in ${room.area}. ${room.moveIn}.`;
  return { title: room.title, description, robots, openGraph: { title, description, images: room.photo ? [`${await siteUrl()}${room.photo.src}`] : undefined } };
}

export default function RoomPage({ params }: PageProps<"/r/[id]">) {
  return <><TopBar title="Room" back={{ href: "/rooms", label: "Rooms" }} /><div className="mx-auto max-w-2xl px-(--gutter) xl:max-w-5xl pt-1 pb-8 lg:mx-0"><Suspense fallback={<Waiting />}><Open params={params} /></Suspense></div></>;
}
async function Open({ params }: Props) {
  const page = await roomOnce((await params).id);
  if (!page) return <EmptyState art={<ClayArt name="moon" />} title="This room isn't open any more" body="It may be filled or paused. There are others to see." action={<Link href="/rooms" className={buttonClass()}>Browse rooms</Link>} />;
  return "problem" in page ? <PageTrouble problem="unavailable" what="this room" /> : <RoomPageView page={page} />;
}
const Waiting = () => <div role="status" aria-label="Loading" className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-8"><Skeleton className="aspect-[4/3] rounded-panel" /><div><Skeleton className="h-8 w-64" /><Skeleton className="mt-3 h-7 w-48" /><Skeleton className="mt-6 h-24" /></div></div>;
