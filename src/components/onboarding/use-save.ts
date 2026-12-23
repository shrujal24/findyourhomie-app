"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SaveProblem, SaveResult } from "@/lib/onboarding/questions";

/** Saves an answer, then moves on. One save at a time, and only a confirmed save leaves the screen. */
export function useSave(next: string) {
  const router = useRouter();
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<SaveProblem>();

  useEffect(() => {
    router.prefetch(next);
    // Next keeps recent pages alive but hidden. This runs when the page hides, so coming back finds it ready again.
    return () => { busy.current = false; setSaving(false); setProblem(undefined); };
  }, [router, next]);

  const run = async (save: () => Promise<SaveResult>) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setProblem(undefined);
    let result: SaveResult;
    try {
      result = navigator.onLine ? await save() : { ok: false, problem: "offline" };
    } catch {
      result = { ok: false, problem: navigator.onLine ? "unavailable" : "offline" };
    }
    // Stays busy until the next page appears, so the button never flashes back.
    if (result.ok) return router.push(next);
    busy.current = false;
    setSaving(false);
    setProblem(result.problem);
  };
  return { run, saving, problem, clear: () => setProblem(undefined) };
}
