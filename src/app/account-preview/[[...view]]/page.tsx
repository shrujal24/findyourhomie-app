import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AccountShell } from "@/components/account/shell";
import { Preview } from "./preview";
import { SCREENS, VIEWS } from "./views";

export const metadata: Metadata = { title: "Account screens preview", robots: { index: false } };

const BASE = "/account-preview";

// Every account screen and state, for design approval, with sample answers instead of real accounts.
// Only on Vercel previews, or locally with ACCOUNT_PREVIEW=1. Never in production. Delete once approved.
export default function AccountPreviewPage({ params }: PageProps<"/account-preview/[[...view]]">) {
  return <Suspense><Gate params={params} /></Suspense>;
}

async function Gate({ params }: Pick<PageProps<"/account-preview/[[...view]]">, "params">) {
  await connection();
  if (process.env.VERCEL_ENV !== "preview" && process.env.ACCOUNT_PREVIEW !== "1") notFound();
  const path = (await params).view?.join("/");
  if (!path) return <Gallery />;
  if (!VIEWS.some((view) => view.path === path)) notFound();
  return <AccountShell base={BASE}><Preview key={path} path={path} /></AccountShell>;
}

function Gallery() {
  return (
    <main className="mx-auto max-w-3xl px-(--gutter) py-12">
      <h1 className="text-display font-bold">Account screens</h1>
      <p className="mt-2 text-ink-soft">Sample only: no accounts, no emails. Use any email and the code 123456. The password &quot;wrong-password&quot; shows the log in error.</p>
      {Object.entries(SCREENS).map(([screen, title]) => (
        <section key={screen} className="mt-8">
          <h2 className="text-title font-semibold">{title}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {VIEWS.filter((view) => view.screen === screen).map(({ path, name }) => (
              <li key={path}><Link href={`${BASE}/${path}`} className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-surface px-4 font-semibold text-primary">{name}</Link></li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
