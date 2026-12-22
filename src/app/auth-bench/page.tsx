import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Bench } from "./bench";

export const metadata: Metadata = { title: "Account test bench", robots: { index: false } };

// A plain page for testing the account logic before its screens are designed. It doesn't exist unless
// AUTH_BENCH=1 is set. Delete this folder once the real screens are in.
export default function AuthBenchPage() {
  return <Suspense><Gate /></Suspense>;
}

async function Gate() {
  await connection();
  if (process.env.AUTH_BENCH !== "1") notFound();
  return <Bench />;
}
