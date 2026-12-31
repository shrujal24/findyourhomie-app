import { Suspense } from "react";
import { AppNav, Sidebar } from "@/components/shell/app-nav";
import { ChatSync } from "@/components/chat/chat-sync";
import { Moments } from "@/components/chat/match-moment";
import { PushOffer } from "@/components/pwa/push-offer";
import { WhenIdle } from "@/components/ui/when-idle";
import { AppStateProvider } from "@/components/shell/app-state";

// The (tabs) folder is a "route group": it shares this layout without adding to the URL.
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppStateProvider>
      <Suspense><ChatSync /></Suspense>
      <div className="lg:flex">
        {/* Only an open chat has an address that isn't known when the page is built. */}
        <Suspense fallback={<Sidebar active="/chats" />}><AppNav /></Suspense>
        <main className="min-w-0 flex-1 pb-(--nav-space) lg:pb-0">{children}</main>
      </div>
      {/* After the page, like every other sheet. */}
      <Suspense><WhenIdle><Moments /><PushOffer /></WhenIdle></Suspense>
    </AppStateProvider>
  );
}
