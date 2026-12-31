import { UserRound } from "lucide-react";
import Link from "next/link";
import { ChaiSketch } from "@/components/brand/chai-sketch";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { TryAgain } from "./try-again";

/** What a page about me shows when it couldn't be read, or there is nobody signed in. */
export function PageTrouble({ problem, what }: { problem: string; what: string }) {
  return problem === "unavailable"
    ? <EmptyState art={<ChaiSketch still className="w-52" />} title={`We couldn't load ${what}`} body="Check your connection and try again." action={<TryAgain />} />
    : <EmptyState icon={UserRound} title="Log in first" body={`You need an account to see ${what}.`} action={<Link href="/log-in" className={buttonClass()}>Log in</Link>} />;
}
/** Rows in the shape of a list, so nothing moves when it arrives. */
export const ListWaiting = () => <div role="status" aria-label="Loading" className="space-y-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 rounded-card" />)}</div>;
export const PAGE = "max-w-2xl px-(--gutter) pt-1 pb-8";
/** The same, with room for two columns of cards on a computer. */
export const WIDE_PAGE = "max-w-2xl px-(--gutter) pt-1 pb-8 xl:max-w-5xl";
