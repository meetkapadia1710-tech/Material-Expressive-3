"use client";

import { useEffect, useState } from "react";
import type { AvailabilityConfig } from "@/content/types";
import {
  computeAvailabilityTime,
  getMsUntilNextMinute,
  type AvailabilityTimeSnapshot,
} from "@/lib/availability-time";

/** The time in the configured zone, once a minute. `null` until the page has started. */
export function useAvailabilityClock(availability: AvailabilityConfig) {
  const [snapshot, setSnapshot] = useState<AvailabilityTimeSnapshot | null>(null);

  useEffect(() => {
    let timeoutId: number | null = null;

    const clearPending = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const syncClock = () => setSnapshot(computeAvailabilityTime(new Date(), availability));

    const scheduleNextMinute = () => {
      clearPending();
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      const delay = getMsUntilNextMinute(new Date());
      timeoutId = window.setTimeout(() => {
        syncClock();
        scheduleNextMinute();
      }, delay);
    };

    syncClock();
    scheduleNextMinute();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        clearPending();
      } else {
        syncClock();
        scheduleNextMinute();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      clearPending();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [availability]);

  return { snapshot };
}
