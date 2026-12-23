import { useState, type RefObject } from "react";

export interface Box { left: number; top: number; width: number; height: number }
/** From the middle of the dialog at rest to where it starts, and how wide its source is. With a frame, also how small it starts. */
export interface Start { x: number; y: number; width: number; scale?: number }

const COMPACT = "(width < 600px)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const middle = ({ left, top, width, height }: Box) => ({ x: left + width / 2, y: top + height / 2 });

/**
 * Null when the source is off the screen or hidden: then there is nothing to grow from.
 * A `frame` in the dialog shows the source itself, as large as it fits, such as a picture
 * in a viewer. Then the dialog starts where the two lie exactly on each other.
 */
export function startFrom(source: Box, dialog: Box, screen: { width: number; height: number }, frame?: Box): Start | null {
  if (source.width <= 0 || source.top + source.height <= 0 || source.left + source.width <= 0 || source.top >= screen.height || source.left >= screen.width) return null;
  const from = middle(source);
  const to = middle(dialog);
  if (!frame) return { x: from.x - to.x, y: from.y - to.y, width: source.width };
  const scale = source.width / Math.min(frame.width, frame.height * source.width / source.height);
  const part = middle(frame);
  return { x: from.x - to.x - scale * (part.x - to.x), y: from.y - to.y - scale * (part.y - to.y), width: source.width, scale };
}

function measure(source: Element | null, dialog?: HTMLDialogElement, frame?: HTMLElement | null) {
  if (!source?.isConnected || matchMedia(REDUCED).matches) return null;
  const { clientWidth, clientHeight } = document.documentElement;
  // Offsets are the dialog's place at rest, also while it is moving. Before it is open, that is the middle of the screen.
  const place = dialog
    ? { left: dialog.offsetLeft, top: dialog.offsetTop, width: dialog.offsetWidth, height: dialog.offsetHeight }
    : { left: 0, top: 0, width: clientWidth, height: clientHeight };
  const inside = frame && { left: place.left + frame.offsetLeft, top: place.top + frame.offsetTop, width: frame.offsetWidth, height: frame.offsetHeight };
  return startFrom(source.getBoundingClientRect(), place, { width: innerWidth, height: innerHeight }, inside ?? undefined);
}

/** What a dialog grows out of. Call `from` in the click handler: measuring any later costs frames. */
export class DialogSource {
  element: Element | null = null;
  start: Start | null = null;
  frame?: RefObject<HTMLElement | null>;
  constructor(frame?: RefObject<HTMLElement | null>) { this.frame = frame; }
  /** `home` is where it returns to, when that is not what was pressed. */
  from(element: Element | null, home = element) {
    this.element = home;
    this.start = measure(element);
  }
  /** While the dialog is open: it closes into this from now on. */
  returnTo(element: Element | null) { this.element = element; }
}

/** `frame`: the box in the dialog that shows the source itself, as large as it fits. */
export function useDialogSource(frame?: RefObject<HTMLElement | null>) {
  const [source] = useState(() => new DialogSource(frame));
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
  if (start.scale) dialog.style.setProperty("--from-scale", start.scale.toFixed(4));
  dialog.dataset.grow = start.scale ? "frame" : "";
}

/** A frame has its place only once the dialog is open. Its transition has begun then, so its first frame is moved. */
function startInFrame(dialog: HTMLDialogElement, { element, frame }: DialogSource) {
  const start = measure(element, dialog, frame?.current);
  if (!start) return;
  const growing = dialog.getAnimations().find((animation) => (animation as CSSTransition).transitionProperty === "transform");
  (growing?.effect as KeyframeEffect | undefined)?.setKeyframes({ transform: [`translate(${start.x.toFixed(1)}px, ${start.y.toFixed(1)}px) scale(${start.scale?.toFixed(4)})`, "none"] });
}

/** Opens the dialog out of its source, with the kit's own transitions: closing halfway turns it around. */
export function openFromSource(dialog: HTMLDialogElement, source: DialogSource) {
  delete dialog.dataset.closing;
  const { start, frame } = source;
  // Used once: opened another way next time, such as with the browser's forward button, it opens the usual way.
  source.start = null;
  // With `data-grow` it is still on its way out, and turns around from where it is.
  const returns = "grow" in dialog.dataset;
  if (!returns) aim(dialog, start && frame ? { ...start, scale: 1 } : start);
  dialog.showModal();
  if (!returns && start && frame) startInFrame(dialog, source);
}

/** Every way of closing ends here. The source may have moved, changed or gone since. */
export function returnToSource(dialog: HTMLDialogElement, source: DialogSource) {
  const onToggle = (event: Event) => {
    if ((event as ToggleEvent).newState !== "closed") return;
    aim(dialog, measure(source.element, isDocked(dialog) ? undefined : dialog, source.frame?.current));
    // Safari and Firefox take a closed dialog away at once. This keeps it drawn until it is back.
    if (!CSS.supports("overlay: auto") && !matchMedia(REDUCED).matches) dialog.dataset.closing = "";
  };
  dialog.addEventListener("beforetoggle", onToggle);
  return () => dialog.removeEventListener("beforetoggle", onToggle);
}
