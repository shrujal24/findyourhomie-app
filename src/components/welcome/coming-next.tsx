import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";

/** Holds the place of a page that other pages already link to, and says so plainly. */
export function ComingNext({ title, body, icon, href, label }: { title: string; body: string; icon: LucideIcon; href: string; label: string }) {
  return (
    <main className="flex min-h-svh flex-col px-(--gutter) pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <Link href="/" aria-label="Back to welcome" className="mx-auto flex min-h-11 items-center"><Logo /></Link>
      <div className="grid flex-1 place-items-center">
        <EmptyState icon={icon} title={title} body={body} action={<Link href={href} className={buttonClass({ size: "lg" })}>{label}</Link>} />
      </div>
    </main>
  );
}
