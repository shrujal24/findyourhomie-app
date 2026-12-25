import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ListWaiting, PageTrouble, WIDE_PAGE } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { loadSaved } from "@/lib/room-feed";
import { Saved } from "./saved";

export const metadata: Metadata = { title: "Saved rooms" };

export default function SavedPage() {
  return <><TopBar title="Saved rooms" back={{ href: "/me", label: "Me" }} /><div className={WIDE_PAGE}><Suspense fallback={<ListWaiting />}><Kept /></Suspense></div></>;
}
async function Kept() {
  await connection();
  const saved = await loadSaved();
  // Visitors can save samples while they look around.
  if ("problem" in saved) return saved.problem === "unavailable" ? <PageTrouble problem="unavailable" what="your saved rooms" /> : <Saved rooms={[]} />;
  return <Saved rooms={saved.rooms} />;
}
