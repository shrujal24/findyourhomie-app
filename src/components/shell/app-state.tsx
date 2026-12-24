"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { quietInstall, shouldSuggestInstall } from "@/components/pwa/install";
import { InstallSheet } from "@/components/pwa/install-sheet";
import { useToast } from "@/components/ui/toast";
import { NO_FILTERS } from "@/lib/filters";
import type { Filters } from "@/lib/types";
import { PostSheet } from "./post-sheet";

type AppState = {
  /** One set of filters shared by Homies and Rooms, as the blueprint asks. */
  filters: Filters;
  setFilters: (f: Filters) => void;
  savedRooms: string[];
  toggleSaved: (id: string) => void;
  /** Which side of Chats is open. Shared so Me can link straight to room requests. */
  chatTab: "homie" | "room";
  setChatTab: (tab: "homie" | "room") => void;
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
  const [savedRooms, setSavedRooms] = useState<string[]>([]);
  const [chatTab, setChatTab] = useState<"homie" | "room">("homie");
  const [sheet, setSheet] = useState<"install" | "post" | null>(null);

  const value = useMemo<AppState>(
    () => ({
      filters,
      setFilters,
      savedRooms,
      toggleSaved(id) {
        const saved = savedRooms.includes(id);
        setSavedRooms(saved ? savedRooms.filter((r) => r !== id) : [...savedRooms, id]);
        // The first saved room is a good moment to suggest installing.
        if (!saved && shouldSuggestInstall()) setSheet("install");
        else toast({ text: saved ? "Removed from saved" : "Saved for this visit" });
      },
      chatTab,
      setChatTab,
      openInstall() {
        quietInstall(7); // They found it themselves, so don't bring it up again.
        setSheet("install");
      },
      openPost: () => setSheet("post"),
    }),
    [filters, savedRooms, chatTab, toast],
  );

  return (
    <AppStateContext value={value}>
      {children}
      <InstallSheet open={sheet === "install"} onClose={() => setSheet(null)} />
      <PostSheet open={sheet === "post"} onClose={() => setSheet(null)} />
    </AppStateContext>
  );
}
