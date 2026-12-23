"use client";

import { useEffect, useRef } from "react";
import { SheetDrag } from "@/lib/sheet-drag";
import { triggerFeedback } from "@/lib/sound-engine";

/** Drag down to dismiss. While the sheet is still sliding it can be caught anywhere. */
export function SheetDragHandle(props: { "data-filter-drag-handle"?: boolean; "data-sheet-drag-handle"?: boolean }) {
  const handle = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = handle.current;
    const sheet = element?.closest("dialog");
    if (!element || !sheet) return;
    const drag = new SheetDrag(sheet, () => triggerFeedback("sheet"));
    let dragged = false;
    const onDown = (event: PointerEvent) => {
      const onHandle = event.target instanceof Node && element.contains(event.target);
      if (!event.isPrimary || event.button !== 0 || !(onHandle || "dragging" in sheet.dataset)) return;
      dragged = true;
      drag.hold(event.clientY, event.timeStamp);
      element.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => { if (event.isPrimary) drag.move(event.clientY, event.timeStamp); };
    const onUp = (event: PointerEvent) => { if (event.isPrimary) drag.release(event.timeStamp); };
    const onCancel = (event: PointerEvent) => { if (event.isPrimary) drag.release(event.timeStamp, true); };
    // Catching a sheet does not press the row under the finger.
    const onTouchEnd = (event: TouchEvent) => { if (dragged) event.preventDefault(); dragged = false; };
    // To Chrome a throw is a scroll that still runs, and it spends the next tap on stopping it.
    const onTouchMove = (event: TouchEvent) => event.preventDefault();
    sheet.addEventListener("pointerdown", onDown);
    sheet.addEventListener("touchend", onTouchEnd, { passive: false });
    element.addEventListener("touchmove", onTouchMove, { passive: false });
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerup", onUp);
    element.addEventListener("pointercancel", onCancel);
    return () => {
      drag.destroy();
      sheet.removeEventListener("pointerdown", onDown);
      sheet.removeEventListener("touchend", onTouchEnd);
      element.removeEventListener("touchmove", onTouchMove);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerup", onUp);
      element.removeEventListener("pointercancel", onCancel);
    };
  }, []);

  return <div {...props} ref={handle} className="m3-sheet-handle" aria-hidden="true"><span /></div>;
}
