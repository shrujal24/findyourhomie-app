import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ListWaiting, PageTrouble, WIDE_PAGE } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { loadListings } from "@/lib/room-feed";
import { Listings } from "./listings";

export const metadata: Metadata = { title: "My listings" };

export default function ListingsPage() {
  return <><TopBar title="My listings" back={{ href: "/me", label: "Me" }} /><div className={WIDE_PAGE}><Suspense fallback={<ListWaiting />}><Mine /></Suspense></div></>;
}
async function Mine() {
  await connection();
  const mine = await loadListings();
  return "problem" in mine ? <PageTrouble problem={mine.problem} what="your listings" /> : <Listings listings={mine} />;
}
