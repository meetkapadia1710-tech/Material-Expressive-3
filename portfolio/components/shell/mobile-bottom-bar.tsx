"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { barDestinations } from "./destinations";
import { useDialogSource } from "@/lib/grow-from-source";
import { DestinationNav } from "./destination-nav";
import { MoreBottomSheet, type MoreBottomSheetProps } from "./more-bottom-sheet";

/** Not a `:has(:focus)` rule on the page: with one, every press restyles a good part of it. */
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const update = (focused: EventTarget | null) => setTyping(focused instanceof Element && focused.matches("main form :is(input, textarea)"));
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

/** Bottom bar on compact, rail on medium. The header takes over from 840px. */
export function MobileBottomBar(sheet: Omit<MoreBottomSheetProps, "open" | "source" | "onClose">) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const source = useDialogSource();
  const typing = useTyping();
  useEffect(() => { setMoreOpen(false); }, [pathname]);
  // The colors of a photo are tried on the page, so the sheet makes room for it.
  useEffect(() => {
    const onPhoto = () => setMoreOpen(false);
    window.addEventListener("portfolio:photo-colors", onPhoto);
    return () => window.removeEventListener("portfolio:photo-colors", onPhoto);
  }, []);

  return (
    <>
      <DestinationNav label="Mobile Navigation" placement="edge" destinations={barDestinations} typing={typing} more={{ open: moreOpen, onOpen: (control) => { source.from(control); setMoreOpen(true); } }} />
      <MoreBottomSheet {...sheet} open={moreOpen} source={source} onClose={() => setMoreOpen(false)} />
    </>
  );
}
