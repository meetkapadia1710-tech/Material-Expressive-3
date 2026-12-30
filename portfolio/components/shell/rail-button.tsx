"use client";

import { useSyncExternalStore } from "react";
import { IconSwap } from "@/components/ui/icon-swap";
import { interfaceCopy } from "@/content/interface";
import { isRailOpen, setRailOpen, watchRail } from "@/lib/rail";
import { triggerFeedback } from "@/lib/sound-engine";

/** At the top of the rail, where the window has room for the wide one. */
export function RailButton({ className }: { className: string }) {
  const open = useSyncExternalStore(watchRail, isRailOpen, () => false);
  const label = open ? interfaceCopy.rail.close : interfaceCopy.rail.open;
  return (
    <button
      type="button"
      className={`m3-icon-button m3-icon-button--standard ${className}`}
      aria-label={label}
      data-tooltip={label}
      data-tooltip-beside
      onClick={(event) => { triggerFeedback("toggle"); setRailOpen(!open, event.currentTarget.closest("nav")!); }}
    >
      <IconSwap icon="menu" to="menu-open" on={open} />
    </button>
  );
}
