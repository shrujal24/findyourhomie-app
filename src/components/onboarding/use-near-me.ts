"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Point = { lat: number; lng: number };
export type NearMe = "idle" | "finding" | "found" | "far" | "off" | "failed";

/**
 * Asks the phone where it is. The position stays on the phone: `onPoint` uses it to choose nearby places,
 * and it is never saved or sent to us. `onPoint` says whether it found any.
 */
export function useNearMe(onPoint: (point: Point) => boolean) {
  const [state, setState] = useState<NearMe>("idle");
  const use = useRef(onPoint), busy = useRef(false);
  useEffect(() => { use.current = onPoint; });
  /** Quietly: when we ask by ourselves, a "no" changes nothing on the page. */
  const ask = useCallback((quietly = false) => {
    if (busy.current) return;
    if (!navigator.geolocation) { if (!quietly) setState("failed"); return; }
    busy.current = true;
    if (!quietly) setState("finding");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { busy.current = false; setState(use.current({ lat: coords.latitude, lng: coords.longitude }) ? "found" : "far"); },
      (error) => { busy.current = false; setState(quietly ? "idle" : error.code === error.PERMISSION_DENIED ? "off" : "failed"); },
      // The nearest city is all we need, so a rough and recent position is fine, and much quicker.
      { enableHighAccuracy: false, maximumAge: 600_000, timeout: 10_000 },
    );
  }, []);
  return { state, ask };
}
