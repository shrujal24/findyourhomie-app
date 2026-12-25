import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ListWaiting, PAGE, PageTrouble } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { loadMyStories } from "@/lib/story-feed";
import { MyStories } from "./my-stories";

export const metadata: Metadata = { title: "My stories" };

export default function MyStoriesPage() {
  return <><TopBar title="My stories" back={{ href: "/me", label: "Me" }} /><div className={PAGE}><Suspense fallback={<ListWaiting />}><Mine /></Suspense></div></>;
}
async function Mine() {
  await connection();
  const mine = await loadMyStories();
  return "problem" in mine ? <PageTrouble problem={mine.problem} what="your stories" /> : <MyStories stories={mine} />;
}
