import { BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { StoryCard } from "@/components/cards/story-card";
import { PageTrouble } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, RoomCardSkeleton } from "@/components/ui/feedback";
import { isId } from "@/lib/chat";
import { siteUrl } from "@/lib/site";
import { loadStories } from "@/lib/story-feed";

type Props = Pick<PageProps<"/s/[id]">, "params">;
const storyOnce = cache(async (id: string) => {
  await connection();
  if (!isId(id)) return null;
  const found = await loadStories(id);
  if ("problem" in found) return found.problem === "not_ready" ? null : { problem: "unavailable" as const };
  return found.stories[0] ? { story: found.stories[0], visitor: found.visitor } : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await storyOnce((await params).id), robots = { index: false };
  if (!found || "problem" in found) return { title: "Story", robots };
  const { title, body, photo } = found.story, description = body.length > 150 ? `${body.slice(0, 147)}...` : body;
  return { title, description, robots, openGraph: { title, description, images: photo ? [`${await siteUrl()}${photo.src}`] : undefined } };
}

export default function StoryPage({ params }: PageProps<"/s/[id]">) {
  return <><TopBar title="Story" back={{ href: "/stories", label: "Stories" }} /><div className="mx-auto max-w-lg px-(--gutter) pt-1 pb-8 lg:mx-0"><Suspense fallback={<RoomCardSkeleton />}><Open params={params} /></Suspense></div></>;
}
async function Open({ params }: Props) {
  const found = await storyOnce((await params).id);
  if (!found) return <EmptyState icon={BookOpen} title="This story isn't here any more" body="There are others to read." action={<Link href="/stories" className={buttonClass()}>Read stories</Link>} />;
  if ("problem" in found) return <PageTrouble problem="unavailable" what="this story" />;
  return <><StoryCard story={found.story} visitor={found.visitor} />{found.visitor && <p className="mt-6 text-center"><Link href="/sign-up" className={buttonClass({ size: "lg" })}>Find your own homie</Link></p>}</>;
}
