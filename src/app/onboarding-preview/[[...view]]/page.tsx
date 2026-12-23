import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Preview } from "./preview";

export const metadata: Metadata = { title: "Onboarding preview", robots: { index: false } };

const VIEWS = [
  { path: "a", name: "First question, direction A", text: "Three solid choices" },
  { path: "b", name: "First question, direction B", text: "Friends in the window" },
  { path: "food", name: "What do you eat?", text: "The layout for every lifestyle question" },
  { path: "all-set", name: "You're all set", text: "The end of onboarding" },
];

// Onboarding designs with sample answers, for approval. Nothing is saved. Only on Vercel previews, or
// locally with ACCOUNT_PREVIEW=1. Never in production. Delete once the real onboarding exists.
export default function OnboardingPreviewPage({ params }: PageProps<"/onboarding-preview/[[...view]]">) {
  return <Suspense><Gate params={params} /></Suspense>;
}

async function Gate({ params }: Pick<PageProps<"/onboarding-preview/[[...view]]">, "params">) {
  await connection();
  if (process.env.VERCEL_ENV !== "preview" && process.env.ACCOUNT_PREVIEW !== "1") notFound();
  const view = (await params).view?.join("/");
  if (!view) return <Gallery />;
  if (!VIEWS.some(({ path }) => path === view)) notFound();
  return <Preview key={view} view={view} />;
}

function Gallery() {
  return (
    <main className="mx-auto max-w-[30.5rem] px-(--gutter) py-12">
      <h1 className="text-display font-bold">Onboarding designs</h1>
      <p className="mt-2 text-ink-soft">Sample only. Nothing you pick is saved.</p>
      <ul className="mt-6 grid gap-3">
        {VIEWS.map(({ path, name, text }) => (
          <li key={path}>
            <Link href={`/onboarding-preview/${path}`} className="block rounded-panel bg-surface p-4 shadow-sticker transition active:scale-[0.98]">
              <span className="block font-display text-lead font-semibold">{name}</span><span className="text-small text-ink-soft">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
