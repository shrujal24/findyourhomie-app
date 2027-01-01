"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { installAsked, shouldSuggestInstall } from "@/components/pwa/install";
import { InstallSheet } from "@/components/pwa/install-sheet";
import { useToast } from "@/components/ui/toast";
import { NO_FILTERS } from "@/lib/filters";
import { saveRoom } from "@/lib/room-actions";
import type { Filters, Room } from "@/lib/types";
import { PostSheet } from "./post-sheet";

type AppState = {
  /** One set of filters shared by Homies and Rooms, as the blueprint asks. */
  filters: Filters;
  setFilters: (f: Filters) => void;
  /** What I saved or removed since the app opened, on top of what our server said. */
  saves: Record<string, { room: Room; keep: boolean }>;
  isSaved: (room: Room) => boolean;
  toggleSaved: (room: Room) => void;
  /** Which side of Chats is open. Shared so Me can link straight to room requests. */
  chatTab: "homie" | "room";
  setChatTab: (tab: "homie" | "room") => void;
  /** The tab I was last on, so notifications can lead back to it. */
  lastTab: string;
  setLastTab: (tab: string) => void;
  openInstall: () => void;
  openPost: () => void;
};

const AppStateContext = createContext<AppState | null>(null);

export function useAppState() {
  const value = use(AppStateContext);
  if (!value) throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}

/** Holds state that several tabs share. It lives in memory only, until there is a backend. */
export function AppStateProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [filters, setFilters] = useState(NO_FILTERS);
  const [saves, setSaves] = useState<AppState["saves"]>({});
  const [chatTab, setChatTab] = useState<"homie" | "room">("homie");
  const [lastTab, setLastTab] = useState("/me");
  const [sheet, setSheet] = useState<"install" | "post" | null>(null);

  const value = useMemo<AppState>(
    () => ({
      filters,
      setFilters,
      saves,
      isSaved: (room) => saves[room.id]?.keep ?? room.saved ?? false,
      toggleSaved(room) {
        const keep = !(saves[room.id]?.keep ?? room.saved ?? false), mark = (value: boolean) => setSaves((s) => ({ ...s, [room.id]: { room, keep: value } }));
        mark(keep);
        // The first saved room is a good moment to suggest installing.
        if (keep && shouldSuggestInstall()) setSheet("install");
        else toast({ text: !keep ? "Removed from saved" : room.sample ? "Saved for this visit" : "Saved" });
        if (!room.sample) void saveRoom(room.id, keep).catch(() => false).then((ok) => {
          if (ok) return;
          mark(!keep);
          toast({ tone: "error", text: navigator.onLine ? "That didn't save. Please try again." : "You're offline, so that didn't save." });
        });
      },
      chatTab,
      setChatTab,
      lastTab,
      setLastTab,
      openInstall() {
        installAsked(); // They found it themselves, so don't bring it up again this visit.
        setSheet("install");
      },
      openPost: () => setSheet("post"),
    }),
    [filters, saves, chatTab, lastTab, toast],
  );

  return (
    <AppStateContext value={value}>
      {children}
      <InstallSheet open={sheet === "install"} onClose={() => setSheet(null)} />
      <PostSheet open={sheet === "post"} onClose={() => setSheet(null)} />
    </AppStateContext>
  );
}
