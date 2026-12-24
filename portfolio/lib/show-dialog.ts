import type { MouseEvent } from "react";

const opened = new WeakMap<Element, number>();

/** Opens every dialog of the site. The dialog takes `ignoreEcho` as its `onClickCapture`. */
export function showDialog(dialog: HTMLDialogElement) {
  opened.set(dialog, performance.now());
  dialog.showModal();
}

/**
 * The second half of a double click on what opened the dialog would press whatever is
 * under the pointer by then. A mouse counts its clicks in one place, a finger counts every
 * tap as the first, and a key counts none: that one is meant.
 */
export function ignoreEcho(event: MouseEvent<HTMLDialogElement>) {
  const finger = event.detail === 1 && (event.nativeEvent as PointerEvent).pointerType !== "mouse";
  const lasts = event.detail > 1 ? 500 : finger ? 300 : 0;
  // When it happened, not when its turn came: a busy device answers late.
  if (event.timeStamp - (opened.get(event.currentTarget) ?? 0) >= lasts) return;
  event.preventDefault();
  event.stopPropagation();
}
