import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LogOutButton } from "@/components/account/log-out-button";
import { getAuth } from "@/lib/auth/client";
import { MeScreen } from "./me-screen";

export const metadata: Metadata = { title: "Me" };

export default function MePage() {
  return <MeScreen logOut={<Suspense><LogOut /></Suspense>} />;
}

async function LogOut() {
  // Supabase checks the time to see if a session has run out, which Next only allows once a real visit begins.
  await connection();
  const claims = await (await getAuth())?.getClaims().catch(() => null);
  return claims?.data ? <LogOutButton /> : null;
}
