"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { barDestinations } from "./destinations";
import { DestinationNav } from "./destination-nav";
import { MoreBottomSheet, type MoreBottomSheetProps } from "./more-bottom-sheet";

/** Bottom bar on compact, rail on medium. The header takes over from 840px. */
export function MobileBottomBar(sheet: Omit<MoreBottomSheetProps, "open" | "onClose">) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => { setMoreOpen(false); }, [pathname]);

  return (
    <>
      <DestinationNav label="Mobile Navigation" placement="edge" destinations={barDestinations} more={{ open: moreOpen, onOpen: () => setMoreOpen(true) }} />
      <MoreBottomSheet {...sheet} open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  );
}
