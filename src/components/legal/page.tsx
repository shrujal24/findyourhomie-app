import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

/** A page of plain text, open to everyone: help, terms, privacy and guidelines. `draft` says a lawyer hasn't checked it. */
export function TextPage({ title, intro, draft = false, children }: { title: string; intro: string; draft?: boolean; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-(--gutter) pt-[calc(env(safe-area-inset-top)+16px)] pb-[calc(env(safe-area-inset-bottom)+48px)]">
      <header className="flex items-center justify-between gap-3"><Link href="/me" aria-label="Back to the app" className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full transition hover:bg-surface-soft active:scale-90"><ArrowLeft size={24} aria-hidden="true" /></Link><Logo /><span className="size-11" /></header>
      <h1 className="mt-8 text-display leading-tight font-bold">{title}</h1>
      <p className="mt-3 text-lead">{intro}</p>
      {draft && <p className="mt-6 rounded-panel bg-surface-warm p-4 text-small"><strong className="font-semibold">This is a draft.</strong> A lawyer still has to check it before findyourhomie opens to everyone.</p>}
      <div className="mt-8 space-y-8 leading-relaxed [&_h2]:mb-2 [&_h2]:text-title [&_h2]:font-semibold [&_li]:mt-1 [&_p+p]:mt-3 [&_p+ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-6">{children}</div>
      <nav aria-label="More" className="mt-12 flex flex-wrap gap-x-6 border-t border-line pt-4">{MORE.map(([href, label]) => <Link key={href} href={href} className="inline-flex min-h-11 min-w-11 items-center font-semibold text-primary">{label}</Link>)}</nav>
    </main>
  );
}
const MORE = [["/help", "Help"], ["/guidelines", "Guidelines"], ["/privacy", "Privacy"], ["/terms", "Terms"]] as const;
export const TEXT_LINK = "font-semibold text-primary underline underline-offset-2";
