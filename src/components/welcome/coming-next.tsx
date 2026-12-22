import { KeyRound } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";

/** Stands in for the account screens until their designs are approved. */
export function ComingNext({ title }: { title: string }) {
  return (
    <main className="flex min-h-svh flex-col px-(--gutter) pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <Link href="/" aria-label="Back to welcome" className="mx-auto flex min-h-11 items-center"><Logo /></Link>
      <div className="grid flex-1 place-items-center">
        <EmptyState
          icon={KeyRound}
          title={title}
          body="Accounts aren't open yet. You can look around the app with sample people and rooms."
          action={<Link href="/homies" className={buttonClass({ size: "lg" })}>Look around</Link>}
        />
      </div>
    </main>
  );
}
