import { useCallback, useEffect } from "react";
import { afterIntro } from "./intro-ready";

/** Loads a part of the page that opens with a press once the page has nothing else to do. Gives back the way to load it now. */
export function useIdlePreload(load: () => Promise<unknown>) {
  const preload = useCallback(() => { void load().catch(() => {}); }, [load]);
  useEffect(() => {
    let cancelIdle: (() => void) | undefined;
    const cancel = afterIntro(() => {
      if ("requestIdleCallback" in window) {
        const handle = window.requestIdleCallback(preload, { timeout: 2000 });
        cancelIdle = () => window.cancelIdleCallback(handle);
      } else {
        const handle = setTimeout(preload, 1000);
        cancelIdle = () => clearTimeout(handle);
      }
    });
    return () => { cancel?.(); cancelIdle?.(); };
  }, [preload]);
  return preload;
}
