"use client";

import { Activity, useLayoutEffect, useRef, useState, type DOMAttributes, type MouseEvent, type ReactNode, type RefObject, type SyntheticEvent } from "react";
import { afterExit } from "@/lib/after-exit";
import { openFromSource, returnToSource, type DialogSource } from "@/lib/grow-from-source";
import { ignoreEcho, showDialog } from "@/lib/show-dialog";
import { triggerFeedback } from "@/lib/sound-engine";

interface ModalProps {
  labelledBy: string;
  /** Runs when the dialog has closed, whatever closed it. */
  onClose: () => void;
  /**
   * Pass it to keep the dialog mounted by its parent: it then plays its closing
   * motion before its content goes. Without it, mounting opens the dialog.
   */
  open?: boolean;
  /** Its content is made before it opens, whenever React has nothing else to do. Needs `open`. */
  prepared?: boolean;
  /** From `useDialogSource`: the dialog grows out of what was pressed and closes back into it. Needs `open`. */
  source?: DialogSource;
  /** `sheet` docks to the bottom at every width; `dialog` is centered. */
  variant?: "dialog" | "sheet";
  /** What a dialog becomes below 600px. */
  compact?: "sheet" | "fullscreen";
  className?: string;
  /** The project whose colors the dialog has. */
  accent?: string;
  dialogRef?: RefObject<HTMLDialogElement | null>;
  /** For keys that work anywhere on the dialog. */
  events?: Pick<DOMAttributes<HTMLDialogElement>, "onKeyDown">;
  children: ReactNode;
}

/** Click handler for any control that closes the dialog it sits in. */
export function closeDialog(event: SyntheticEvent<Element>) {
  event.currentTarget.closest("dialog")?.close();
}

/** True when a click landed on the backdrop, not on the dialog's own padding. */
export function isBackdropClick(event: MouseEvent<HTMLDialogElement>) {
  if (event.target !== event.currentTarget) return false;
  const box = event.currentTarget.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}

/**
 * The one modal dialog. The native element provides the focus trap, Escape, the
 * inert page and focus return; every way of closing it ends in the `close`
 * event, which runs `onClose`.
 */
export function Modal({ labelledBy, onClose, open = true, prepared = false, source, variant = "dialog", compact = "sheet", className = "", accent, dialogRef, events, children }: ModalProps) {
  const ownRef = useRef<HTMLDialogElement>(null);
  const ref = dialogRef ?? ownRef;
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (dialog.open) return;
      if (source) openFromSource(dialog, source);
      else showDialog(dialog);
      return;
    }
    dialog.close();
    return afterExit(dialog, () => setPresent(false));
  }, [open, present, ref, source]);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog && source) return returnToSource(dialog, source);
  }, [present, ref, source]);

  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, [ref]);

  if (!present && !prepared) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={`${variant === "sheet" ? "adaptive-sheet" : "m3-dialog"} ${className}`.trim()}
      data-compact={variant === "dialog" ? compact : undefined}
      data-project-accent={accent}
      data-lenis-prevent="true"
      {...events}
      onCancel={() => { if (variant === "sheet") triggerFeedback("sheet"); }}
      onClickCapture={ignoreEcho}
      onClick={(event) => {
        if (!isBackdropClick(event)) return;
        if (variant === "sheet") triggerFeedback("sheet");
        event.currentTarget.close();
      }}
      // `open` is true again when Strict Mode has remounted the dialog.
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
    >
      {prepared ? <Activity mode={present ? "visible" : "hidden"}>{children}</Activity> : children}
    </dialog>
  );
}
