import { SPRING_PRESETS } from "./spring-driver";

type Side = "left" | "right" | "top" | "bottom";
type Box = Record<Side, number>;
interface EdgeSpring { from: number; velocity: number; to: number; stiffness: number }
interface Track { edges: Record<Side, EdgeSpring>; animations: Animation[] }

/*
 * The edge that leads runs on the M3 Expressive default spatial spring and the
 * edge that follows on the slow one (ratio 0.8 for both, so official values).
 * The difference stretches the indicator while it travels, which is our choice.
 */
const LEAD_STIFFNESS = SPRING_PRESETS.spatial.stiffness;
const FOLLOW_STIFFNESS = 200;
const RATIO = 0.8;
const DURATION_S = 0.65;
const STEPS = 40;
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

/**
 * The whole move as frames that only shift and scale, so the browser can play them without
 * the page. A page that is just being drawn cannot make it stutter then. A stretched pill
 * cannot be scaled, its ends would not stay round. So there are two pills of the greatest
 * length: the first follows the trailing edge and clips the second, which follows the other.
 */
export function moveFrames(edges: Record<Side, EdgeSpring>) {
  const target = { width: edges.right.to - edges.left.to, height: edges.bottom.to - edges.top.to };
  const down = Math.abs(edges.top.to - edges.top.from) > Math.abs(edges.left.to - edges.left.from);
  const boxes = Array.from({ length: STEPS + 1 }, (_, step) => {
    const at = (side: Side) => step === STEPS ? edges[side].to : sampleEdge(edges[side], (step / STEPS) * DURATION_S).value;
    return { left: at("left"), right: at("right"), top: at("top"), bottom: at("bottom") };
  });
  const lengthOf = (box: Box) => down ? box.bottom - box.top : box.right - box.left;
  const length = Math.ceil(Math.max(...boxes.map(lengthOf)));
  const thickness = down ? target.width : target.height;
  const px = (value: number) => `${value.toFixed(2)}px`;
  return {
    size: down ? { width: target.width, height: length } : { width: length, height: target.height },
    radius: Math.min(target.width, target.height) / 2,
    outer: boxes.map((box) => {
      const travel = Math.min(1, Math.max(0, lengthOf(box) - (down ? target.height : target.width)) / thickness);
      const squash = (1 - (2 * TRAVEL_SQUASH_PX * travel) / thickness).toFixed(4);
      return `translate(${px(box.left)}, ${px(box.top)}) scale(${down ? `${squash}, 1` : `1, ${squash}`})`;
    }),
    inner: boxes.map((box) => `translate${down ? "Y" : "X"}(${px(lengthOf(box) - length)})`),
  };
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
  const pills = Array.from(list.querySelectorAll<HTMLElement>("[data-nav-pill]"));
  const pillOf = (key: string | undefined) => pills.find((pill) => pill.dataset.navPill === key);
  const running = tracks.get(list);
  const source = pillOf(fromKey);
  const target = pillOf(toKey);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;

  const stop = () => {
    tracks.delete(list);
    delete list.dataset.moving;
    running?.animations.forEach((animation) => animation.cancel());
  };
  if (!indicator || !target || (!source && !running) || reduced || !list.offsetWidth) return stop();

  const seconds = Math.min(DURATION_S, Number(running?.animations[0].currentTime ?? 0) / 1000);
  const to = boxOf(target, list);
  const rest = source ? boxOf(source, list) : to;
  const start = (side: Side) => running ? sampleEdge(running.edges[side], seconds) : { value: rest[side], velocity: 0 };
  const starts = { left: start("left"), right: start("right"), top: start("top"), bottom: start("bottom") };
  const movesRight = to.left + to.right > starts.left.value + starts.right.value;
  const movesDown = to.top + to.bottom > starts.top.value + starts.bottom.value;
  const leads: Record<Side, boolean> = { left: !movesRight, right: movesRight, top: !movesDown, bottom: movesDown };
  const edge = (side: Side): EdgeSpring => ({ from: starts[side].value, velocity: starts[side].velocity, to: to[side], stiffness: leads[side] ? LEAD_STIFFNESS : FOLLOW_STIFFNESS });
  const edges = { left: edge("left"), right: edge("right"), top: edge("top"), bottom: edge("bottom") };

  const { size, radius, outer, inner } = moveFrames(edges);
  Object.assign(indicator.style, { width: `${size.width}px`, height: `${size.height}px`, borderRadius: `${radius}px` });
  list.dataset.moving = "";
  const timing = { duration: DURATION_S * 1000, fill: "both" } as const;
  const animations = [indicator.animate({ transform: outer }, timing), indicator.animate({ transform: inner }, { ...timing, pseudoElement: "::before" })];
  const track: Track = { edges, animations };
  tracks.set(list, track);
  running?.animations.forEach((animation) => animation.cancel());
  animations[0].onfinish = () => {
    if (tracks.get(list) !== track) return;
    tracks.delete(list);
    delete list.dataset.moving;
    animations.forEach((animation) => animation.cancel());
  };
}
