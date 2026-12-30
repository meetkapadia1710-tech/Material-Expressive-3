"use client";

import { startTransition, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { barDestinations } from "./destinations";
import { useDialogSource } from "@/lib/grow-from-source";
import { afterIntro } from "@/lib/intro-ready";
import { DestinationNav } from "./destination-nav";
import { MoreBottomSheet, type MoreBottomSheetProps } from "./more-bottom-sheet";

/** After this, the first page has loaded and laid out what is below its first screen. */
const PREPARE_MS = 1000;

/** Not a `:has(:focus)` rule on the page: with one, every press restyles a good part of it. */
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    let now = false;
    // Only when it changes. The link that was tapped loses its focus while React puts the new page
    // in, and a state that is set there, even to what it was, makes React do all the rest at once.
    const update = (focused: EventTarget | null) => {
      const next = focused instanceof Element && focused.matches("main form :is(input, textarea)");
      if (next !== now) setTyping(now = next);
    };
    const onFocusIn = (event: FocusEvent) => update(event.target);
    const onFocusOut = (event: FocusEvent) => update(event.relatedTarget);
    update(document.activeElement);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);
  return typing;
}

/** The sheet is made once the page is there and has nothing else to do. From 840px the rail needs none. */
function usePrepared() {
  const [prepared, setPrepared] = useState(false);
  useEffect(() => {
    let timer = 0;
    const cancel = afterIntro(() => { timer = window.setTimeout(() => { if (matchMedia("(width < 840px)").matches) startTransition(() => setPrepared(true)); }, PREPARE_MS); });
    return () => { cancel?.(); window.clearTimeout(timer); };
  }, []);
  return prepared;
}

/** Bottom bar on compact, rail on medium. From 840px the rail in the header takes over. */
export function MobileBottomBar(sheet: Omit<MoreBottomSheetProps, "open" | "source" | "onClose">) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const source = useDialogSource();
  const typing = useTyping();
  const prepared = usePrepared();
  useEffect(() => { setMoreOpen(false); }, [pathname]);
  // The colors of a photo are tried on the page, so the sheet makes room for it.
  useEffect(() => {
    const onPhoto = () => setMoreOpen(false);
    window.addEventListener("portfolio:photo-colors", onPhoto);
    return () => window.removeEventListener("portfolio:photo-colors", onPhoto);
  }, []);

  return (
    <>
      {/* First, so that the sheet is open and laid out when the indicator in the bar measures its way. */}
      <MoreBottomSheet {...sheet} open={moreOpen} prepared={prepared} source={source} onClose={() => setMoreOpen(false)} />
      <DestinationNav label="Mobile Navigation" placement="edge" destinations={barDestinations} typing={typing} more={{ open: moreOpen, onOpen: (control) => { source.from(control); setMoreOpen(true); } }} />
    </>
  );
}
