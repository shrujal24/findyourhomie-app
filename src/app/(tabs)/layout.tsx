import { AppNav } from "@/components/shell/app-nav";
import { AppStateProvider } from "@/components/shell/app-state";

// The (tabs) folder is a "route group": it shares this layout without adding to the URL.
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppStateProvider>
      <div className="lg:flex">
        <AppNav />
        <main className="min-w-0 flex-1 pb-[calc(var(--nav-h)+env(safe-area-inset-bottom))] lg:pb-0">{children}</main>
      </div>
    </AppStateProvider>
  );
}
