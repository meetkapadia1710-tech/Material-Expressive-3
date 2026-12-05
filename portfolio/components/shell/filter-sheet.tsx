"use client";

import { useId, useRef, type ReactNode, type RefObject } from "react";
import { triggerFeedback } from "@/lib/sound-engine";

export function FilterSheet({ dialogRef, count, canClear, onClear, children }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  count: number;
  canClear: boolean;
  onClear: () => void;
  children: ReactNode;
}) {
  const headingId = useId();
  const dragStart = useRef<{ y: number; time: number } | null>(null);
  return (
    <dialog ref={dialogRef} className={`adaptive-sheet filter-sheet`} aria-labelledby={headingId} onClick={event => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) event.currentTarget.close();
    }}>
      <div className="filter-sheet-handle" data-filter-drag-handle aria-hidden="true"
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          dragStart.current = { y: event.clientY, time: performance.now() };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (dragStart.current) dialogRef.current?.style.setProperty("--sheet-drag", `${Math.max(0, event.clientY - dragStart.current.y)}px`);
        }}
        onPointerCancel={() => { dragStart.current = null; dialogRef.current?.style.removeProperty("--sheet-drag"); }}
        onPointerUp={event => {
          const start = dragStart.current;
          dragStart.current = null;
          dialogRef.current?.style.removeProperty("--sheet-drag");
          if (!start) return;
          const distance = event.clientY - start.y;
          if (distance > 72 || (distance > 24 && distance / Math.max(1, performance.now() - start.time) > .55)) {
            triggerFeedback("sheet");
            dialogRef.current?.close();
          }
        }}><span /></div>
      <header><h2 id={headingId}>Filters</h2></header>
      <div className="filter-sheet-fields" data-scroll-region>
        {children}
      </div>
      <footer className="filter-sheet-actions">
        <button type="button" className="button button-secondary" disabled={!canClear} onClick={() => { triggerFeedback("toggle"); onClear(); }}>Clear all</button>
        <button type="button" className="button button-primary" onClick={() => { triggerFeedback("sheet"); dialogRef.current?.close(); }}><span aria-live="polite">Show {count} results</span></button>
      </footer>
    </dialog>
  );
}

export const filterChipClass = "filter-sheet-chip";
