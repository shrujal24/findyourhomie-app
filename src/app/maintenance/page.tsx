import { Wrench } from "lucide-react";
import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { EmptyState } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Back soon", robots: { index: false } };

/** Every address shows this while MAINTENANCE is on. */
export default function MaintenancePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-(--gutter) pt-[calc(env(safe-area-inset-top)+28px)]">
      <Logo />
      <div className="grid flex-1 place-items-center pb-12"><EmptyState icon={Wrench} title="We're fixing up the place" body="findyourhomie is closed for a short while. Your account, chats and listings are safe. Please try again in a few minutes." /></div>
    </main>
  );
}
