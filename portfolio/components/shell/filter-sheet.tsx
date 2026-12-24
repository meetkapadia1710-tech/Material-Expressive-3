"use client";

import { useId, type ReactNode, type RefObject } from "react";
import { isBackdropClick } from "@/components/ui/modal";
import { SheetDragHandle } from "@/components/ui/sheet-drag-handle";
import { ignoreEcho } from "@/lib/show-dialog";
import { triggerFeedback } from "@/lib/sound-engine";

export function FilterSheet({ dialogRef, count, canClear, onClear, children }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  count: number;
  canClear: boolean;
  onClear: () => void;
  children: ReactNode;
}) {
  const headingId = useId();
  return (
    <dialog ref={dialogRef} className="adaptive-sheet filter-sheet" aria-labelledby={headingId} onClickCapture={ignoreEcho} onClick={event => {
      if (isBackdropClick(event)) event.currentTarget.close();
    }}>
      <SheetDragHandle data-filter-drag-handle />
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
