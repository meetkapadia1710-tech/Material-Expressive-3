import { cssOutline, interpolateOutline, shapeOutlines, type ShapeName } from "./rounded-polygons";
import { sampleSpring } from "./shape-clock";

const frequency = 21;
const duration = 420;
const intervals = 16;
/** After this interval only 2% of the way is left. */
const settled = 12;
/** Points move in straight lines between two frames, so a quarter turn needs a few. */
const turnSteps = 8;
const restingClips = new Map<ShapeName, string>();
const pairedClips = new Map<string, Keyframe[]>();
const turnedOutlines = new Map<string, { outlines: number[][]; frames: Keyframe[] }>();

function rest(name: ShapeName) {
  let clip = restingClips.get(name);
  if (!clip) {
    clip = cssOutline(shapeOutlines[name]);
    restingClips.set(name, clip);
  }
  return clip;
}

function makeFrames(points: number[], velocity: number[], end: number[], last = intervals) {
  return Array.from({ length: last + 1 }, (_, i) => {
    const offset = (i / intervals) ** 1.5;
    return {
      offset,
      clipPath: cssOutline(i === intervals ? end : points.map((value, index) =>
        sampleSpring(value, velocity[index], end[index], offset * duration / 1000, frequency).value)),
    };
  });
}

/** Outlines on the way from `name` to `to`, turned a quarter. The points turn, not the
    element: that would need its own layer and mask, and more layers for all that follows. */
function turned(name: ShapeName, to: ShapeName) {
  const pair = name + "/" + to;
  let turn = turnedOutlines.get(pair);
  if (!turn) {
    const outlines = Array.from({ length: turnSteps + 1 }, (_, step) => {
      const mixed = interpolateOutline(shapeOutlines[name], shapeOutlines[to], step / turnSteps).map(value => value - 50);
      const angle = step / turnSteps * Math.PI / 2, cos = Math.cos(angle), sin = Math.sin(angle);
      return mixed.map((value, i) => 50 + (i % 2 ? mixed[i - 1] * sin + value * cos : value * cos - mixed[i + 1] * sin));
    });
    turn = { outlines, frames: outlines.map(points => ({ clipPath: cssOutline(points) })) };
    turnedOutlines.set(pair, turn);
  }
  return turn;
}

export function connectShape(element: HTMLElement, scope: HTMLElement, targets: Record<string, ShapeName>) {
  if (!CSS.supports("clip-path", rest(targets.rest))) return;
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const style = getComputedStyle(element);
  const readState = () => style.getPropertyValue("--morph-state").trim();
  const shapeOf = (state: string) => targets[state] ?? targets.rest;
  /** How the outline looks at this scroll position. */
  const outline = (name: ShapeName, progress: number) => {
    if (!progress) return shapeOutlines[name];
    const { outlines } = turned(name, targets.scroll), step = Math.min(Math.floor(progress * turnSteps), turnSteps - 1);
    return interpolateOutline(outlines[step], outlines[step + 1], progress * turnSteps - step);
  };
  /** With a `scroll` shape: what the page's scrolling drives (`shape-scroll` in styles/motion.css). */
  let scrolling: KeyframeEffect | undefined;
  let target = shapeOf(readState());
  let points = shapeOutlines[target];
  let end = points;
  let velocity = points.map(() => 0);
  let animation: Animation | undefined;
  let disposed = false;
  let queued = false;

  element.dataset.sharedMorph = "";
  element.style.clipPath = rest(target);
  followScroll();

  function followScroll() {
    if (!targets.scroll) return;
    scrolling = element.getAnimations().find(item => (item as CSSAnimation).animationName === "shape-scroll")?.effect as KeyframeEffect | undefined;
    scrolling?.setKeyframes(turned(target, targets.scroll).frames);
  }

  function update() {
    queued = false;
    if (disposed || !element.isConnected) return;
    const state = readState();
    // Nothing says when a press is over: a tap ends before the browser lets go of
    // `:active`, and a mouse button can be released somewhere else.
    if (state === "press") requestAnimationFrame(schedule);
    const next = shapeOf(state);
    if (next === target && !preference.matches) return;
    const previous = target;
    const running = animation;
    const progress = scrolling?.getComputedTiming().progress ?? 0;
    if (running) {
      const seconds = Number(running.currentTime ?? 0) / 1000;
      const samples = points.map((v, i) => sampleSpring(v, velocity[i], end[i], seconds, frequency));
      points = samples.map(sample => sample.value);
      velocity = samples.map(sample => sample.velocity);
      running.cancel();
      animation = undefined;
    } else {
      points = outline(previous, progress);
      velocity = points.map(() => 0);
    }
    target = next;
    end = outline(next, progress);
    element.style.clipPath = rest(next);
    scrolling?.setKeyframes(turned(next, targets.scroll).frames);
    if (preference.matches) return;
    const pair = [previous, next, scrolling && targets.scroll].join("/");
    const plain = !running && !progress;
    let frames = plain ? pairedClips.get(pair) : undefined;
    if (!frames) {
      // Without a last frame the browser ends at what lies below this animation. While the
      // page scrolls a shape, that is its outline at the scroll position of that moment.
      frames = makeFrames(points, velocity, end, scrolling ? settled : intervals);
      if (plain) pairedClips.set(pair, frames);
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
  const events = ["pointerenter", "pointerleave", "pointerdown", "pointerup", "pointercancel", "focusin", "focusout"];
  for (const event of events) scope.addEventListener(event, schedule);
  const observer = new MutationObserver(schedule);
  // Touch marks what it presses in the next frame; `:active` comes later.
  if (scope !== element) observer.observe(scope, { attributes: true, attributeFilter: ["data-touch-pressed"] });
  observer.observe(element, { attributes: true, attributeFilter: ["data-morphed", "data-selected", "data-touch-pressed"] });
  preference.addEventListener("change", schedule);
  preference.addEventListener("change", followScroll);
  document.addEventListener("visibilitychange", updateVisibility);
  return () => {
    disposed = true;
    animation?.cancel();
    observer.disconnect();
    for (const event of events) scope.removeEventListener(event, schedule);
    preference.removeEventListener("change", schedule);
    preference.removeEventListener("change", followScroll);
    document.removeEventListener("visibilitychange", updateVisibility);
    delete element.dataset.sharedMorph;
    element.style.removeProperty("clip-path");
  };
}
