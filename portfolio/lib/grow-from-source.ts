import { useState } from "react";

export interface Box { left: number; top: number; width: number; height: number }
/** From the middle of the dialog at rest to the middle of its source, and how wide the source is. */
export interface Start { x: number; y: number; width: number }

const COMPACT = "(width < 600px)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const middle = ({ left, top, width, height }: Box) => ({ x: left + width / 2, y: top + height / 2 });

/** Null when the source is off the screen or hidden: then there is nothing to grow from. */
export function startFrom(source: Box, dialog: Box, screen: { width: number; height: number }): Start | null {
  if (source.width <= 0 || source.top + source.height <= 0 || source.left + source.width <= 0 || source.top >= screen.height || source.left >= screen.width) return null;
  const from = middle(source);
  const to = middle(dialog);
  return { x: from.x - to.x, y: from.y - to.y, width: source.width };
}

function measure(source: Element | null, dialog?: HTMLDialogElement) {
  if (!source?.isConnected || matchMedia(REDUCED).matches) return null;
  const { clientWidth, clientHeight } = document.documentElement;
  // Offsets are the dialog's place at rest, also while it is moving. Before it is open, that is the middle of the screen.
  const place = dialog
    ? { left: dialog.offsetLeft, top: dialog.offsetTop, width: dialog.offsetWidth, height: dialog.offsetHeight }
    : { left: 0, top: 0, width: clientWidth, height: clientHeight };
  return startFrom(source.getBoundingClientRect(), place, { width: innerWidth, height: innerHeight });
}

/** What a dialog grows out of. Call `from` in the click handler: measuring any later costs frames. */
export class DialogSource {
  element: Element | null = null;
  start: Start | null = null;
  /** `home` is where it returns to, when that is not what was pressed. */
  from(element: Element | null, home = element) {
    this.element = home;
    this.start = measure(element);
  }
}

export function useDialogSource() {
  const [source] = useState(() => new DialogSource());
  return source;
}

/** Stands on the lower edge. Its styles then count from the middle of the screen, not from its own. */
const isDocked = (dialog: HTMLDialogElement) => dialog.matches(".adaptive-sheet") || dialog.dataset.compact === "sheet" && matchMedia(COMPACT).matches;

/** Puts the dialog's closed state (`data-grow` in styles/kit.css) on its source, if it can. */
function aim(dialog: HTMLDialogElement, start: Start | null) {
  if (!start) { delete dialog.dataset.grow; return; }
  dialog.style.setProperty("--from-x", `${start.x.toFixed(1)}px`);
  dialog.style.setProperty("--from-y", `${start.y.toFixed(1)}px`);
  dialog.style.setProperty("--from-width", `${start.width.toFixed(1)}px`);
  dialog.dataset.grow = "";
}

/** Opens the dialog out of its source, with the kit's own transitions: closing halfway turns it around. */
export function openFromSource(dialog: HTMLDialogElement, source: DialogSource) {
  delete dialog.dataset.closing;
  // With `data-grow` it is still on its way out, and turns around from where it is.
  if (!("grow" in dialog.dataset)) aim(dialog, source.start);
  // Used once: opened another way next time, such as with the browser's forward button, it opens the usual way.
  source.start = null;
  dialog.showModal();
}

/** Every way of closing ends here. The source may have moved, changed or gone since. */
export function returnToSource(dialog: HTMLDialogElement, source: DialogSource) {
  const onToggle = (event: Event) => {
    if ((event as ToggleEvent).newState !== "closed") return;
    aim(dialog, measure(source.element, isDocked(dialog) ? undefined : dialog));
    // Safari and Firefox take a closed dialog away at once. This keeps it drawn until it is back.
    if (!CSS.supports("overlay: auto") && !matchMedia(REDUCED).matches) dialog.dataset.closing = "";
  };
  dialog.addEventListener("beforetoggle", onToggle);
  return () => dialog.removeEventListener("beforetoggle", onToggle);
}
