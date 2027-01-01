import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ListWaiting, PAGE, PageTrouble } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { getDb } from "@/lib/db";
import { loadAnswers } from "@/lib/onboarding/answers";
import { hiddenBecause } from "@/lib/onboarding/visible";
import { dayLong } from "@/lib/said";
import { LookingStatusRow } from "../looking-status";
import { Settings } from "./settings";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <><TopBar title="Settings" back={{ href: "/me", label: "Me" }} /><div className={PAGE}><Suspense fallback={<ListWaiting />}><Mine /></Suspense></div></>;
}
async function Mine() {
  await connection();
  const db = await getDb();
  if ("problem" in db) return <PageTrouble problem={db.problem!} what="your settings" />;
  const [loaded, blocks, account] = await Promise.all([loadAnswers(db), db.rpc("my_blocks"), db.rpc("my_account")]);
  if ("problem" in loaded || blocks.error) return <PageTrouble problem="unavailable" what="your settings" />;
  const { email, app_metadata: how } = db.claims, status = loaded.answers.status;
  return (
    <Settings
      about={[loaded.answers.name, loaded.answers.born && `born ${dayLong(loaded.answers.born)}`].filter(Boolean).join(", ")}
      email={typeof email === "string" ? email : ""} google={!(how?.providers as string[] | undefined)?.includes("email")} admin={Boolean(account.data?.admin)} blocked={blocks.data as { id: string; name: string }[]}
      status={<LookingStatusRow saved={status} missing={hiddenBecause({ ...loaded.answers, status: "looking" })} />}
    />
  );
}
