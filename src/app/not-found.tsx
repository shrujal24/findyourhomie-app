import Link from "next/link";
import { ClayArt } from "@/components/brand/clay-art";
import { Logo } from "@/components/brand/logo";
import { buttonClass } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-(--gutter) pt-[calc(env(safe-area-inset-top)+28px)]">
      <Logo />
      <div className="grid flex-1 place-items-center pb-12">
        <EmptyState art={<ClayArt name="dog" />} title="Nobody lives here" body="That link is old or mistyped." action={<Link href="/homies" className={buttonClass()}>Meet some homies</Link>} />
      </div>
    </main>
  );
}
