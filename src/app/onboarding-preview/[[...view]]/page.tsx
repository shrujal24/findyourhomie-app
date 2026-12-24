import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Preview } from "./preview";

export const metadata: Metadata = { title: "Onboarding preview", robots: { index: false } };

const VIEWS = [
  { path: "intent", name: "What brings you here?", text: "The first question" },
  { path: "about", name: "Tell us about you", text: "Empty, as a new person sees it. Tap Continue to see what is missing" },
  { path: "about-filled", name: "Tell us about you, filled in", text: "The same as the mockup" },
  { path: "work", name: "What do you do?", text: "Nothing picked" },
  { path: "work-filled", name: "What do you do? Filled in", text: "The same as the mockup" },
  { path: "where", name: "Where do you want to live?", text: "Looking for a place. Try the search" },
  { path: "when", name: "When do you want to move?", text: "Looking for a place" },
  { path: "budget", name: "What's your monthly budget?", text: "Type or slide" },
  { path: "room-where", name: "Where is your room?", text: "Has a room" },
  { path: "room-when", name: "When is it available?", text: "Has a room" },
  { path: "rent", name: "What's the monthly rent?", text: "Has a room" },
  { path: "food", name: "What do you eat?", text: "Nothing picked, as a new person sees it" },
  { path: "food-picked", name: "What do you eat? Two picked", text: "The same as the reference picture" },
  { path: "food-error", name: "What do you eat? Save fails once", text: "Continue shows the error, then works" },
  { path: "languages", name: "Which languages do you speak?", text: "Try Add another" },
  { path: "bedtime", name: "When do you go to bed?", text: "One answer" },
  { path: "tidiness", name: "How tidy are you?", text: "One answer" },
  { path: "guests", name: "Guests and parties at home?", text: "One answer" },
  { path: "smoking", name: "Do you smoke or drink?", text: "One answer" },
  { path: "pets", name: "How about pets?", text: "One answer" },
  { path: "work-from", name: "Where do you work or study?", text: "One answer" },
  { path: "deal-breakers", name: "Any deal-breakers?", text: "Pick three, then try a fourth" },
  { path: "photo", name: "Add your photos", text: "Photos stay on your device here. The second one fails once" },
  { path: "about-me", name: "A little about you", text: "Tick one and finish the sentence" },
  { path: "notifications", name: "Don't miss a match", text: "Nothing is really asked here" },
  { path: "all-set", name: "You're all set", text: "With sample answers" },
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
