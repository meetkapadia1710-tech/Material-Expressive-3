"use client";

import { useRef, type PointerEvent } from "react";
import { triggerFeedback } from "@/lib/sound-engine";

const sheetOf = (event: PointerEvent<HTMLElement>) => event.currentTarget.closest("dialog");

/** Drag down to dismiss. The sheet follows through `--sheet-drag` (styles/kit.css). */
export function SheetDragHandle(props: { "data-filter-drag-handle"?: boolean; "data-sheet-drag-handle"?: boolean }) {
  const dragStart = useRef<{ y: number; time: number } | null>(null);

  function endDrag(event: PointerEvent<HTMLElement>) {
    const start = dragStart.current;
    const sheet = sheetOf(event);
    dragStart.current = null;
    sheet?.removeAttribute("data-dragging");
    sheet?.style.removeProperty("--sheet-drag");
    return start;
  }

  return (
    <div
      {...props}
      className="m3-sheet-handle"
      aria-hidden="true"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        dragStart.current = { y: event.clientY, time: performance.now() };
        sheetOf(event)?.setAttribute("data-dragging", "");
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (dragStart.current) sheetOf(event)?.style.setProperty("--sheet-drag", `${Math.max(0, event.clientY - dragStart.current.y)}px`);
      }}
      onPointerCancel={endDrag}
      onPointerUp={(event) => {
        const start = endDrag(event);
        if (!start) return;
        const distance = event.clientY - start.y;
        if (distance > 72 || (distance > 24 && distance / Math.max(1, performance.now() - start.time) > .55)) {
          triggerFeedback("sheet");
          sheetOf(event)?.close();
        }
      }}
    ><span /></div>
  );
}
