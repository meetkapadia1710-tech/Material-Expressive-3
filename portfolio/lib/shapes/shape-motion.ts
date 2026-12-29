import { cssOutline, shapeOutlines, type ShapeName } from "./rounded-polygons";
import { sampleSpring } from "./shape-clock";

const frequency = 21;
const duration = 420;
const intervals = 16;
const restingClips = new Map<ShapeName, string>();
const pairedClips = new Map<string, Keyframe[]>();

function rest(name: ShapeName) {
  let clip = restingClips.get(name);
  if (!clip) {
    clip = cssOutline(shapeOutlines[name]);
    restingClips.set(name, clip);
  }
  return clip;
}

function makeFrames(points: number[], velocity: number[], end: number[]) {
  return Array.from({ length: intervals + 1 }, (_, i) => {
    const offset = (i / intervals) ** 1.5;
    return {
      offset,
      clipPath: cssOutline(i === intervals ? end : points.map((value, index) =>
        sampleSpring(value, velocity[index], end[index], offset * duration / 1000, frequency).value)),
    };
  });
}

export function connectShape(element: HTMLElement, scope: HTMLElement, targets: Record<string, ShapeName>) {
  if (!CSS.supports("clip-path", rest(targets.rest))) return;
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const style = getComputedStyle(element);
  const readState = () => style.getPropertyValue("--morph-state").trim();
  const shapeOf = (state: string) => targets[state] ?? targets.rest;
  let target = shapeOf(readState());
  let points = shapeOutlines[target];
  let velocity = points.map(() => 0);
  let animation: Animation | undefined;
  let disposed = false;
  let queued = false;
  let pressed = false;

  element.dataset.sharedMorph = "";
  element.style.clipPath = rest(target);

  function update() {
    queued = false;
    if (disposed || !element.isConnected) return;
    const state = readState();
    pressed = state === "press";
    // Nothing says when a press is over: a tap ends before the browser lets go of
    // `:active`, and a mouse button can be released somewhere else.
    if (state === "press") requestAnimationFrame(schedule);
    const next = shapeOf(state);
    if (next === target && !preference.matches) return;
    const previous = target;
    const running = animation;
    if (running) {
      const seconds = Number(running.currentTime ?? 0) / 1000;
      const samples = points.map((v, i) => sampleSpring(v, velocity[i], shapeOutlines[previous][i], seconds, frequency));
      points = samples.map(sample => sample.value);
      velocity = samples.map(sample => sample.velocity);
      running.cancel();
      animation = undefined;
    } else {
      points = shapeOutlines[previous];
      velocity = points.map(() => 0);
    }
    target = next;
    element.style.clipPath = rest(next);
    if (preference.matches) return;
    const pair = previous + "/" + next;
    let frames = running ? undefined : pairedClips.get(pair);
    if (!frames) {
      frames = makeFrames(points, velocity, shapeOutlines[next]);
      if (!running) pairedClips.set(pair, frames);
    }
    animation = element.animate(frames, { duration, easing: "linear" });
    const current = animation;
    current.onfinish = () => { if (animation === current) animation = undefined; };
  }

  // Read the CSS state on interaction changes. The document timeline samples
  // the keyframes without application callbacks or string building per frame.
  function schedule() {
    if (!queued) {
      queued = true;
      queueMicrotask(update);
    }
  }
  function updateVisibility() {
    if (document.hidden) animation?.pause();
    else animation?.play();
  }
  // A finger changes nothing yet when it lands: the mark below says when it presses.
  const onEvent = (event: Event) => { if (pressed || (event as PointerEvent).pointerType !== "touch") schedule(); };
  const events = ["pointerenter", "pointerleave", "pointerdown", "pointerup", "pointercancel", "focusin", "focusout"];
  for (const event of events) scope.addEventListener(event, onEvent);
  const observer = new MutationObserver(schedule);
  // Touch marks what it presses; `:active` comes later.
  if (scope !== element) observer.observe(scope, { attributes: true, attributeFilter: ["data-touch-pressed"] });
  observer.observe(element, { attributes: true, attributeFilter: ["data-morphed", "data-touch-pressed"] });
  preference.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", updateVisibility);
  return () => {
    disposed = true;
    animation?.cancel();
    observer.disconnect();
    for (const event of events) scope.removeEventListener(event, onEvent);
    preference.removeEventListener("change", schedule);
    document.removeEventListener("visibilitychange", updateVisibility);
    delete element.dataset.sharedMorph;
    element.style.removeProperty("clip-path");
  };
}
