import { SPRING_PRESETS } from "./spring-driver";

type Side = "left" | "right" | "top" | "bottom";
type Box = Record<Side, number>;
interface EdgeSpring { from: number; velocity: number; to: number; stiffness: number }
interface Track { edges: Record<Side, EdgeSpring>; seconds: number; frame: number }

/*
 * The edge that leads runs on the M3 Expressive default spatial spring and the
 * edge that follows on the slow one (ratio 0.8 for both, so official values).
 * The difference stretches the indicator while it travels. The stretch and the
 * corner change that goes with it are our choice.
 */
const LEAD_STIFFNESS = SPRING_PRESETS.spatial.stiffness;
const FOLLOW_STIFFNESS = 200;
const RATIO = 0.8;
const DURATION_S = 0.65;
/** The most one frame may advance. Drawing stops for a moment while a page change takes its snapshots, and the move waits instead of skipping ahead. */
const MAX_STEP_S = 0.034;
/** Room around the list, so the overshoot at either end is not cut off. Same value in destination-nav.module.css. */
const BLEED_PX = 8;
const TRAVEL_RADIUS_PX = 8;
const TRAVEL_SQUASH_PX = 3;

const tracks = new WeakMap<HTMLElement, Track>();

export function sampleEdge({ from, velocity, to, stiffness }: EdgeSpring, seconds: number) {
  const frequency = Math.sqrt(stiffness);
  const decay = RATIO * frequency;
  const swing = frequency * Math.sqrt(1 - RATIO * RATIO);
  const offset = from - to;
  const slope = (velocity + decay * offset) / swing;
  const fade = Math.exp(-decay * seconds);
  const cos = Math.cos(swing * seconds);
  const sin = Math.sin(swing * seconds);
  return {
    value: to + fade * (offset * cos + slope * sin),
    velocity: fade * ((slope * swing - decay * offset) * cos - (offset * swing + decay * slope) * sin),
  };
}

/** Layout box of a pill inside its list. Offsets ignore the press scale, unlike getBoundingClientRect. */
function boxOf(pill: HTMLElement, list: HTMLElement): Box {
  let left = 0;
  let top = 0;
  for (let node: HTMLElement | null = pill; node && node !== list; node = node.offsetParent as HTMLElement | null) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { left, top, right: left + pill.offsetWidth, bottom: top + pill.offsetHeight };
}

function frameAt(edges: Record<Side, EdgeSpring>, seconds: number, size: { width: number; height: number }) {
  const at = (side: Side) => sampleEdge(edges[side], seconds).value;
  const box: Box = { left: at("left"), right: at("right"), top: at("top"), bottom: at("bottom") };
  const target = { width: edges.right.to - edges.left.to, height: edges.bottom.to - edges.top.to };
  const stretchX = Math.max(0, box.right - box.left - target.width);
  const stretchY = Math.max(0, box.bottom - box.top - target.height);
  const thickness = Math.min(target.width, target.height);
  const travel = Math.min(1, Math.max(stretchX, stretchY) / thickness);
  const squashX = stretchY > stretchX ? travel * TRAVEL_SQUASH_PX : 0;
  const squashY = stretchX > stretchY ? travel * TRAVEL_SQUASH_PX : 0;
  const radius = thickness / 2 + (TRAVEL_RADIUS_PX - thickness / 2) * travel;
  const px = (value: number) => `${(value + BLEED_PX).toFixed(2)}px`;
  return `inset(${px(box.top + squashY)} ${px(size.width - box.right + squashX)} ${px(size.height - box.bottom + squashY)} ${px(box.left + squashX)} round ${radius.toFixed(2)}px)`;
}

/**
 * Slides the shared selection from one destination to another. At rest the
 * selected item draws its own pill in CSS, so nothing here has to run on load,
 * on resize or when fonts change. A move that starts during another one picks up
 * its position and speed.
 */
export function slideNavigationIndicator(list: HTMLElement | null, fromKey: string | undefined, toKey: string | undefined) {
  if (!list) return;
  const indicator = list.querySelector<HTMLElement>("[data-nav-indicator]");
  const pillOf = (key: string | undefined) => Array.from(list.querySelectorAll<HTMLElement>("[data-nav-pill]")).find((pill) => pill.dataset.navPill === key);
  const running = tracks.get(list);
  const source = pillOf(fromKey);
  const target = pillOf(toKey);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;

  const stop = () => {
    if (running) cancelAnimationFrame(running.frame);
    tracks.delete(list);
    delete list.dataset.moving;
  };
  if (!indicator || !target || (!source && !running) || reduced || !list.offsetWidth) return stop();

  const to = boxOf(target, list);
  const rest = source ? boxOf(source, list) : to;
  const start = (side: Side) => running ? sampleEdge(running.edges[side], running.seconds) : { value: rest[side], velocity: 0 };
  const starts = { left: start("left"), right: start("right"), top: start("top"), bottom: start("bottom") };
  const movesRight = to.left + to.right > starts.left.value + starts.right.value;
  const movesDown = to.top + to.bottom > starts.top.value + starts.bottom.value;
  const leads: Record<Side, boolean> = { left: !movesRight, right: movesRight, top: !movesDown, bottom: movesDown };
  const edge = (side: Side): EdgeSpring => ({ from: starts[side].value, velocity: starts[side].velocity, to: to[side], stiffness: leads[side] ? LEAD_STIFFNESS : FOLLOW_STIFFNESS });
  const edges = { left: edge("left"), right: edge("right"), top: edge("top"), bottom: edge("bottom") };
  const size = { width: list.offsetWidth, height: list.offsetHeight };

  if (running) cancelAnimationFrame(running.frame);
  const track: Track = { edges, seconds: 0, frame: 0 };
  tracks.set(list, track);
  indicator.style.clipPath = frameAt(edges, 0, size);
  list.dataset.moving = "";
  let last = performance.now();
  const step = (now: number) => {
    track.seconds += Math.min(MAX_STEP_S, Math.max(0, now - last) / 1000);
    last = now;
    if (track.seconds >= DURATION_S || !list.isConnected) {
      tracks.delete(list);
      delete list.dataset.moving;
      return;
    }
    indicator.style.clipPath = frameAt(edges, track.seconds, size);
    track.frame = requestAnimationFrame(step);
  };
  track.frame = requestAnimationFrame(step);
}
