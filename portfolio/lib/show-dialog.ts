import type { MouseEvent } from "react";
import { comeBack, restBehind } from "./page-arrival";

const opened = new WeakMap<Element, number>();
/** What pressed last in an open dialog. Asked at the press: Safari says of every click that a mouse made it. */
let pointer = "";
const onPress = (event: PointerEvent) => { pointer = event.pointerType; };

/** Opens every dialog of the site. The dialog takes `ignoreEcho` as its `onClickCapture`. */
export function showDialog(dialog: HTMLDialogElement) {
  opened.set(dialog, performance.now());
  dialog.addEventListener("pointerdown", onPress, { capture: true, passive: true });
  restBehind();
  dialog.addEventListener("close", comeBack, { once: true });
  dialog.showModal();
}

/**
 * The second half of a double click on what opened the dialog would press whatever is
 * under the pointer by then. A mouse counts its clicks in one place, a finger counts every
 * tap as the first, and a key counts none: that one is meant.
 */
export function ignoreEcho(event: MouseEvent<HTMLDialogElement>) {
  const finger = event.detail === 1 && pointer !== "mouse";
  const lasts = event.detail > 1 ? 500 : finger ? 300 : 0;
  // When it happened, not when its turn came: a busy device answers late.
  if (event.timeStamp - (opened.get(event.currentTarget) ?? 0) >= lasts) return;
  event.preventDefault();
  event.stopPropagation();
}
