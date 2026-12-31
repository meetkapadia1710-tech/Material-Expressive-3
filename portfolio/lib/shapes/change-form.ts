import { playMotion } from "@/components/motion/motion-tokens";
import { shapeChange, shapeFrom, type MaterialShapeName } from "./material-shapes";

type Change = { animation: Animation; pair: string };
const changing = new WeakMap<HTMLElement, Change>();
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function change(element: HTMLElement, own: MaterialShapeName, other: MaterialShapeName, on: boolean, token: string, delay?: number) {
  const last = changing.get(element);
  const pair = `${own} ${other}`;
  const [rest, turned] = shapeChange(own, other);
  const [from, to] = on ? [rest, turned] : [turned, rest];
  // Halfway, it goes on from what is on the screen. Only outlines of the same pair have their points on the same rays.
  const now = last ? getComputedStyle(element).clipPath : from;
  const clipPath = last && last.pair !== pair ? shapeFrom(now, on ? other : own) ?? [from, to] : [now, to];
  const animation = playMotion(element, { clipPath: [...clipPath] }, token, { fill: "both", delay });
  changing.set(element, { animation, pair });
  last?.animation.cancel();
  return animation;
}

/** The form that is on the screen when a new page comes in. */
let onScreen: MaterialShapeName | undefined;

/** A page brings its own form. Gives back what it turns out of: the first page has nothing. */
export function arriveAs(form: MaterialShapeName) {
  const last = onScreen;
  onScreen = form;
  return last;
}

/** Works out both outlines ahead of time. On a slow device the first turn would lose a frame to it. */
export function prepareTurn(own: MaterialShapeName, other: MaterialShapeName) {
  if (!still()) shapeChange(own, other);
}

/** An element with a form (`<MaterialForm>`) turns into another one and stays that way. */
export function turnInto(element: HTMLElement, own: MaterialShapeName, other: MaterialShapeName, token = "--m3-spatial-default") {
  if (!still()) change(element, own, other, true, token);
}

/** Back to its own form, where the stylesheet takes over again. An element that has not turned comes from `other`. */
export function turnBack(element: HTMLElement, own: MaterialShapeName, other: MaterialShapeName, token = "--m3-spatial-default", delay = 0) {
  if (still()) {
    changing.get(element)?.animation.cancel();
    changing.delete(element);
    return;
  }
  const animation = change(element, own, other, false, token, delay);
  animation.onfinish = () => {
    if (changing.get(element)?.animation === animation) changing.delete(element);
    animation.cancel();
  };
}
