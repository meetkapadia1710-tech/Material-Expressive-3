import { useState, type RefObject } from "react";
import { playMotion } from "@/components/motion/motion-tokens";
import { shapesInBox, type MaterialShapeName } from "@/lib/shapes/material-shapes";
import { restBehind } from "@/lib/page-arrival";
import { showDialog } from "@/lib/show-dialog";

export interface Box { left: number; top: number; width: number; height: number }
/** How a dialog starts: moved by this much from its place at rest, and this small. */
export interface Start { x: number; y: number; scaleX: number; scaleY: number }

const REDUCED = "(prefers-reduced-motion: reduce)";
const middle = ({ left, top, width, height }: Box) => ({ x: left + width / 2, y: top + height / 2 });

/** Off the screen or hidden there is nothing to grow from. */
export const canBeSeen = ({ left, top, width, height }: Box, screen: { width: number; height: number }) =>
  width > 0 && top + height > 0 && left + width > 0 && top < screen.height && left < screen.width;

/**
 * The dialog starts exactly as large as what was pressed. A `frame` in the dialog shows the
 * source itself, as large as it fits, such as a picture in a viewer. Then the dialog keeps
 * its form and starts where the two lie on each other.
 */
export function startFrom(source: Box, dialog: Box, frame?: Box): Start {
  const from = middle(source);
  const to = middle(dialog);
  if (!frame) return { x: from.x - to.x, y: from.y - to.y, scaleX: source.width / dialog.width, scaleY: source.height / dialog.height };
  const scale = source.width / Math.min(frame.width, frame.height * source.width / source.height);
  const part = middle(frame);
  return { x: from.x - to.x - scale * (part.x - to.x), y: from.y - to.y - scale * (part.y - to.y), scaleX: scale, scaleY: scale };
}

function look(element: Element | null): Box | null {
  if (!element?.isConnected || matchMedia(REDUCED).matches) return null;
  const box = element.getBoundingClientRect();
  return canBeSeen(box, { width: innerWidth, height: innerHeight }) ? wholePicture(element, box) : null;
}

/** A dialog shows all of a picture, also where the page cuts it off at the right or at the bottom (`object-fit: cover`). */
export function wholePicture(element: Partial<HTMLImageElement>, box: Box): Box {
  const { naturalWidth, naturalHeight } = element;
  if (!naturalWidth || !naturalHeight) return box;
  const scale = Math.max(box.width / naturalWidth, box.height / naturalHeight);
  return { left: box.left, top: box.top, width: naturalWidth * scale, height: naturalHeight * scale };
}

/** The dialog has to be open. Offsets are its place at rest, also while it is moving. */
function firstFrame(source: Box, dialog: HTMLDialogElement, frame?: HTMLElement | null) {
  const place = { left: dialog.offsetLeft, top: dialog.offsetTop, width: dialog.offsetWidth, height: dialog.offsetHeight };
  const inside = frame && { left: place.left + frame.offsetLeft, top: place.top + frame.offsetTop, width: frame.offsetWidth, height: frame.offsetHeight };
  const { x, y, scaleX, scaleY } = startFrom(source, place, inside ?? undefined);
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;
}

/** What a dialog grows out of. Call `from` in the click handler: measuring any later costs frames. */
export class DialogSource {
  element: Element | null = null;
  box: Box | null = null;
  frame?: RefObject<HTMLElement | null>;
  /** What was pressed is no box: the dialog starts as the first of these forms and closes into the second. */
  forms?: readonly [MaterialShapeName, MaterialShapeName];
  constructor(frame?: RefObject<HTMLElement | null>) { this.frame = frame; }
  /** `home` is where it returns to, when that is not what was pressed. */
  from(element: Element | null, home = element, forms = this.forms) {
    this.element = home;
    this.forms = forms;
    this.box = look(element);
    restBehind();
  }
  /** While the dialog is open: it closes into this from now on. */
  returnTo(element: Element | null) { this.element = element; }
}

/** `frame`: the box in the dialog that shows the source itself, as large as it fits. */
export function useDialogSource(frame?: RefObject<HTMLElement | null>) {
  const [source] = useState(() => new DialogSource(frame));
  return source;
}

const unfolding = new WeakMap<HTMLElement, Animation>();

/** The dialog comes out of a form, or goes back into one. Closing halfway goes on from what is on the screen. */
function unfold(dialog: HTMLDialogElement, forms: NonNullable<DialogSource["forms"]>, open: boolean) {
  const { forms: [first, last], box } = shapesInBox(...forms);
  const running = unfolding.get(dialog);
  const now = running?.playState === "running" ? getComputedStyle(dialog).clipPath : open ? first : box;
  const animation = playMotion(dialog, { clipPath: [now, open ? box : last] }, open ? "--m3-spatial-slow" : "--m3-spatial-default", { fill: open ? "backwards" : "both" });
  unfolding.set(dialog, animation);
  running?.cancel();
}

/** Opens the dialog out of its source, with the kit's own transitions: closing halfway turns it around. */
export function openFromSource(dialog: HTMLDialogElement, source: DialogSource) {
  delete dialog.dataset.closing;
  const { box, frame } = source;
  // Used once: opened another way next time, such as with the browser's forward button, it opens the usual way.
  source.box = null;
  // With `data-grow` it is still on its way out, and turns around from where it is.
  const returns = "grow" in dialog.dataset;
  if (!returns && box) dialog.dataset.grow = frame ? "frame" : "";
  showDialog(dialog);
  if (source.forms && (returns || box)) unfold(dialog, source.forms, true);
  if (returns || !box) return;
  // It has a size only now. Its transition has begun by then, so its first frame is moved.
  const transform = [firstFrame(box, dialog, frame?.current), "none"];
  const growing = dialog.getAnimations().find((animation) => (animation as CSSTransition).transitionProperty === "transform");
  (growing?.effect as KeyframeEffect | undefined)?.setKeyframes({ transform });
}

/** Every way of closing ends here. The source may have moved, changed or gone since. */
export function returnToSource(dialog: HTMLDialogElement, source: DialogSource) {
  const onToggle = (event: Event) => {
    if ((event as ToggleEvent).newState !== "closed") return;
    const box = look(source.element);
    if (box) {
      dialog.style.setProperty("--from", firstFrame(box, dialog, source.frame?.current));
      dialog.dataset.grow = source.frame ? "frame" : "";
      if (source.forms) unfold(dialog, source.forms, false);
    } else delete dialog.dataset.grow;
    // Safari and Firefox take a closed dialog away at once. This keeps it drawn until it is back.
    if (!CSS.supports("overlay: auto") && !matchMedia(REDUCED).matches) dialog.dataset.closing = "";
  };
  dialog.addEventListener("beforetoggle", onToggle);
  return () => dialog.removeEventListener("beforetoggle", onToggle);
}
