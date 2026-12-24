"use client";

import { useRef, useState } from "react";
import { shrinkPhoto } from "@/lib/shrink-photo";

type Change = { kind: "new"; file: Blob; hue: number | null; url: string } | { kind: "none" };

/** The photo as the person sees it: one chosen just now, or the saved one. `change` is what still needs saving. */
export function usePhoto(saved: string | null) {
  const [stored, setStored] = useState(saved);
  const [change, setChange] = useState<Change | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [trouble, setTrouble] = useState<string>();
  // Only the latest choice counts, however long an earlier photo takes.
  const turn = useRef(0);
  const shown = change ? (change.kind === "new" ? change.url : null) : stored;

  const start = () => { setTrouble(undefined); return ++turn.current; };
  const swap = (next: Change | null) => {
    if (change?.kind === "new") URL.revokeObjectURL(change.url);
    setPreparing(false);
    setChange(next);
  };
  const pick = async (file: File) => {
    const mine = start();
    setPreparing(true);
    try {
      const small = await shrinkPhoto(file);
      if (mine === turn.current) swap({ kind: "new", ...small, url: URL.createObjectURL(small.file) });
    } catch {
      if (mine !== turn.current) return;
      setPreparing(false);
      setTrouble("We couldn't open that photo. Try a different one.");
    }
  };
  return {
    shown, change, preparing, trouble, pick,
    remove: () => { start(); swap(stored ? { kind: "none" } : null); },
    /** Forgets anything not saved. */
    reset: () => { start(); swap(null); },
    settled: () => { setStored(shown); setChange(null); },
  };
}
