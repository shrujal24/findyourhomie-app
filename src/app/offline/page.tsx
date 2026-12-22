import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";
import { EmptyState } from "@/components/ui/feedback";
import { RetryButton } from "./retry-button";

export const metadata: Metadata = { title: "Offline", robots: { index: false } };

// The service worker saves this page and shows it when there is no connection.
export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-(--gutter) pt-[calc(env(safe-area-inset-top)+28px)]">
      <Logo />
      <div className="grid flex-1 place-items-center pb-12">
        <EmptyState icon={WifiOff} title="You're offline" body="Check your Wi-Fi or data, then try again. Your homies aren't going anywhere." action={<RetryButton />} />
      </div>
    </main>
  );
}
