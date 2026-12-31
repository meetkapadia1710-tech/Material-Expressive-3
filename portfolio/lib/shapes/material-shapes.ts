/**
 * The 35 forms of Material's shape library, drawn by us: each one is a list of corners and
 * how round they are. From that come its exact outline and a polygon for every change of form.
 */

/** x, y and how round, on a square of 100. A corner that is round 0 is sharp. */
type Corner = readonly [x: number, y: number, round: number];
interface Form {
  corners: readonly Corner[];
  /** Every ray from here meets the outline once. That is what lets one form turn into any other. */
  center?: readonly [x: number, y: number];
}

const TURN = Math.PI * 2;

/** The same few corners again and again around the middle: `at` is their place in one part, 0 to 1. */
function around(parts: number, corners: readonly (readonly [at: number, radius: number, round: number])[], turn = 0): Form {
  return { corners: Array.from({ length: parts }, (_, part) => corners.map(([at, radius, round]): Corner => {
    const angle = (part + at + turn) / parts * TURN;
    return [50 + Math.sin(angle) * radius, 50 - Math.cos(angle) * radius, round];
  })).flat() };
}

/** The right half from top to bottom. The left one is its mirror image. */
function mirrored(right: readonly Corner[], center?: Form["center"]): Form {
  const left = right.filter(([x]) => x !== 50).map(([x, y, round]): Corner => [100 - x, y, round]).reverse();
  return { corners: [...right, ...left], center };
}

/** A form turned by an eighth, to the upper right. */
const slanted = ({ corners }: Form): Form => ({ corners: corners.map(([x, y, round]): Corner => [50 + (x + y - 100) * Math.SQRT1_2, 50 + (y - x) * Math.SQRT1_2, round]) });
/** As round as the sides allow. */
const FULL = 99;
/** So many short sides that it is an ellipse. */
const ellipse = (height: number): Form => ({ corners: around(24, [[0, 50, FULL]]).corners.map(([x, y, round]): Corner => [x, 50 + (y - 50) * height, round]) });

const box = (left: number, top: number, right: number, bottom: number, ...round: [number, number, number, number]): Form =>
  ({ corners: [[left, top, round[0]], [right, top, round[1]], [right, bottom, round[2]], [left, bottom, round[3]]] });

/** Waves without corners or straight parts: every part has one hill and one valley, and the hill is the rounder one. */
const cookie = (parts: number, valley: number, tight: number, turn = 0) => around(parts, [[0, 50, FULL], [0.5, valley, FULL * tight]], turn);
/** Leaves that touch in a sharp fold. */
const leaves = (parts: number, fold: number, spread: number) => around(parts, [[0, fold, 0], [0.5 - spread, 58, FULL], [0.5 + spread, 58, FULL]]);
/** Rays with a soft tip. */
const rays = (parts: number, valley: number, round: number) => around(parts, [[0, 50, round], [0.5, valley, round]]);

const forms = {
  circle: box(0, 0, 100, 100, 50, 50, 50, 50),
  square: box(0, 0, 100, 100, 30, 30, 30, 30),
  slanted: { corners: [[20, 4, 24], [104, 4, 20], [80, 96, 24], [-4, 96, 20]] },
  arch: box(0, 0, 100, 100, 50, 50, 18, 18),
  fan: box(0, 0, 100, 100, 16, 84, 16, 16),
  arrow: { corners: [[50, -8, 18], [112, 104, 17], [50, 80, 26], [-12, 104, 17]] },
  semiCircle: box(0, 18, 100, 80, 50, 50, 12, 12),
  oval: slanted(ellipse(0.66)),
  pill: slanted(box(-15, 17, 115, 83, 33, 33, 33, 33)),
  triangle: { corners: [[50, -10, 18], [112, 96, 18], [-12, 96, 18]], center: [50, 60] },
  diamond: { corners: [[50, -8, 26], [98, 50, 22], [50, 108, 26], [2, 50, 22]] },
  clamShell: { corners: [[22, 12, 16], [78, 12, 16], [106, 50, 14], [78, 88, 16], [22, 88, 16], [-6, 50, 14]] },
  pentagon: around(5, [[0, 58, 19]]),
  gem: mirrored([[62, 0, 26], [94, 24, 20], [101, 78, 20], [50, 106, 26]]),
  sunny: rays(8, 40, 8),
  verySunny: rays(8, 35, 4),
  cookie4: cookie(4, 28, 0.9, 0.5),
  cookie6: cookie(6, 37, 0.85),
  cookie7: cookie(7, 38.5, 0.85),
  cookie9: cookie(9, 40.5, 0.85),
  cookie12: cookie(12, 42.5, 0.85),
  ghostish: mirrored([[100, 0, 50], [100, 112, 20], [50, 86, 30]]),
  clover4: leaves(4, 40, 0.24),
  clover8: leaves(8, 43, 0.24),
  burst: rays(12, 40, 1.6),
  softBurst: rays(10, 38, 5),
  boom: rays(15, 30, 1.2),
  softBoom: around(16, [[0, 34, 0], [0.36, 50, FULL], [0.64, 50, FULL]]),
  flower: around(8, [[0, 41, 0], [0.22, 51, FULL], [0.5, 60, 11], [0.78, 51, FULL]]),
  puffy: mirrored([[50, 13, 0], [54, 0, FULL], [73, 1, FULL], [77, 16, 0], [88, 6, FULL], [101, 21, FULL], [94, 36, 0], [107, 38, FULL], [107, 62, FULL], [94, 64, 0], [101, 79, FULL], [88, 94, FULL], [77, 84, 0], [73, 99, FULL], [54, 100, FULL], [50, 87, 0]]),
  puffyDiamond: around(4, [[0, 57, 13], [0.23, 41, 0], [0.38, 48, 13], [0.62, 48, 13], [0.77, 41, 0]]),
  pixelCircle: mirrored([[70, 0, 0], [70, 8, 0], [84, 8, 0], [84, 16, 0], [92, 16, 0], [92, 30, 0], [100, 30, 0], [100, 70, 0], [92, 70, 0], [92, 84, 0], [84, 84, 0], [84, 92, 0], [70, 92, 0], [70, 100, 0]]),
  pixelTriangle: mirrored([[62, 0, 0], [62, 18, 0], [74, 18, 0], [74, 36, 0], [87, 36, 0], [87, 54, 0], [100, 54, 0], [100, 92, 0]], [50, 62]),
  bun: mirrored([[50, 0, 0], [92, 0, 26], [106, 36, 20], [92, 50, 4], [106, 64, 20], [92, 100, 26], [50, 100, 0]]),
  heart: mirrored([[50, 18, 3], [66, -6, 24], [108, 0, 32], [103, 44, 40], [50, 106, 12]]),
} satisfies Record<string, Form>;

export type MaterialShapeName = keyof typeof forms;
export const materialShapes = Object.keys(forms) as MaterialShapeName[];

/** Straight to `start`, then along an arc to `end`. `round` 0: a sharp corner, so both are the same point. */
interface Bend { start: Point; end: Point; round: number; clockwise: boolean }
type Point = readonly [x: number, y: number];

const between = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** The corners, cut round. Where two do not fit on the side between them, both give way. */
function bends(corners: readonly Corner[]): Bend[] {
  const at = (index: number) => corners[(index + corners.length) % corners.length];
  const point = (index: number): Point => [at(index)[0], at(index)[1]];
  const cuts = corners.map(([, , round], index) => {
    const [before, here, after] = [point(index - 1), point(index), point(index + 1)];
    const [a, b] = [between(here, before), between(here, after)];
    const cos = ((before[0] - here[0]) * (after[0] - here[0]) + (before[1] - here[1]) * (after[1] - here[1])) / (a * b);
    // The tangent of half the angle of the corner.
    const slope = Math.sqrt((1 - cos) / (1 + cos));
    return { cut: round / slope, slope };
  });
  const side = (index: number) => Math.min(1, between(point(index), point(index + 1)) / ((cuts[index].cut + cuts[(index + 1) % corners.length].cut) || 1));
  return corners.map((_, index) => {
    const [before, here, after] = [point(index - 1), point(index), point(index + 1)];
    const cut = cuts[index].cut * Math.min(side((index + corners.length - 1) % corners.length), side(index));
    const towards = (to: Point): Point => { const share = cut / between(here, to); return [here[0] + (to[0] - here[0]) * share, here[1] + (to[1] - here[1]) * share]; };
    const turns = (here[0] - before[0]) * (after[1] - here[1]) - (here[1] - before[1]) * (after[0] - here[0]);
    return { start: towards(before), end: towards(after), round: cut * cuts[index].slope, clockwise: turns > 0 };
  });
}

/** Points along the outline, close enough together to be the outline. */
function trace(form: Bend[]): Point[] {
  return form.flatMap(({ start, end, round, clockwise }) => {
    const chord = between(start, end);
    if (chord < 0.01) return [start];
    const half = Math.asin(Math.min(1, chord / 2 / round));
    const depth = Math.sqrt(Math.max(0, round * round - chord * chord / 4)) * (clockwise ? 1 : -1);
    const middle: Point = [(start[0] + end[0]) / 2 - (end[1] - start[1]) / chord * depth, (start[1] + end[1]) / 2 + (end[0] - start[0]) / chord * depth];
    const first = Math.atan2(start[1] - middle[1], start[0] - middle[0]);
    const steps = Math.max(2, Math.ceil(half / 0.05));
    return Array.from({ length: steps + 1 }, (_, step): Point => {
      const angle = first + half * 2 * step / steps * (clockwise ? 1 : -1);
      return [middle[0] + Math.cos(angle) * round, middle[1] + Math.sin(angle) * round];
    });
  });
}

/** Clockwise from the top, 0 to one turn. */
function angleOf([x, y]: Point, [cx, cy]: Point) {
  const angle = (Math.atan2(x - cx, cy - y) + TURN) % TURN;
  return angle > TURN - 1e-4 ? 0 : angle;
}

interface Outline { bends: Bend[]; points: Point[]; angles: number[]; center: Point; keys: number[] }
const outlines = new Map<MaterialShapeName, Outline>();

/** Every form fills the same square: as large as it fits, in the middle. */
function outlineOf(name: MaterialShapeName): Outline {
  const known = outlines.get(name);
  if (known) return known;
  const { corners, center = [50, 50] }: Form = forms[name];
  const rough = bends(corners);
  const [xs, ys] = [0, 1].map((axis) => trace(rough).map((point) => point[axis]));
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = 100 / Math.max(right - left, bottom - top);
  const place = ([x, y]: Point): Point => [50 + (x - (left + right) / 2) * scale, 50 + (y - (top + bottom) / 2) * scale];
  const fitted = rough.map((bend): Bend => ({ ...bend, start: place(bend.start), end: place(bend.end), round: bend.round * scale }));
  const middle = place(center);
  // From the top on, so that every outline starts at the same place.
  const sorted = trace(fitted).map((point) => ({ point, angle: angleOf(point, middle) }));
  const first = sorted.reduce((best, { angle }, index) => angle < sorted[best].angle ? index : best, 0);
  const ordered = [...sorted.slice(first), ...sorted.slice(0, first)];
  const outline = {
    bends: fitted, center: middle,
    points: ordered.map(({ point }) => point), angles: ordered.map(({ angle }) => angle),
    keys: fitted.flatMap(({ start, end }) => [angleOf(start, middle), angleOf(end, middle)]),
  };
  outlines.set(name, outline);
  return outline;
}

/** The exact outline, for an SVG path on a square of `size`. Its numbers are whole, so a form that is shown large needs a large one. */
export function shapePath(name: MaterialShapeName, size: number) {
  const onBox = (point: Point) => point.map((value) => Math.round(value * size / 100));
  let [x, y] = [0, 0];
  const by = (next: number[]) => {
    const step = `${next[0] - x}${next[1] < y ? "" : " "}${next[1] - y}`;
    [x, y] = next;
    return step;
  };
  return outlineOf(name).bends.map(({ start, end, round, clockwise }, index) => {
    const radius = Math.round(round * size / 100);
    const [from, to] = [onBox(start), onBox(end)];
    const line = index && from[0] === x && from[1] === y ? "" : `${index ? "l" : "M"}${by(from)}`;
    return line + (from[0] === to[0] && from[1] === to[1] ? "" : `a${radius} ${radius} 0 0 ${clockwise ? 1 : 0} ${by(to)}`);
  }).join("") + "z";
}

/** Where the rays at these angles meet the outline. */
function meet({ points, angles, center }: Outline, rays: readonly number[]): Point[] {
  let next = 0;
  return rays.map((ray) => {
    while (next < angles.length && angles[next] < ray) next += 1;
    const [a, b] = [points[(next || points.length) - 1], points[next % points.length]];
    const [dx, dy] = [Math.sin(ray), -Math.cos(ray)];
    const [ex, ey] = [b[0] - a[0], b[1] - a[1]];
    const cross = dx * ey - dy * ex;
    const reach = Math.abs(cross) < 1e-9 ? between(center, a) : ((a[0] - center[0]) * ey - (a[1] - center[1]) * ex) / cross;
    return [center[0] + dx * reach, center[1] + dy * reach];
  });
}

/** Enough rays for a form that is as large as a window. */
const EVEN_RAYS = 96;
const polygon = (points: readonly Point[]) => `polygon(${points.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(",")})`;
const changes = new Map<string, readonly [string, string]>();

/** So many outlines with a point on the same rays, at every corner of each: CSS turns one into another. */
function onSameRays(all: readonly Outline[]) {
  const rays = [...Array.from({ length: EVEN_RAYS }, (_, index) => index / EVEN_RAYS * TURN), ...all.flatMap(({ keys }) => keys)]
    .sort((one, other) => one - other)
    .filter((ray, index, sorted) => !index || ray - sorted[index - 1] > 0.004);
  return all.map((outline) => polygon(meet(outline, rays)));
}

/** One form and another it can turn into. */
export function shapeChange(from: MaterialShapeName, to: MaterialShapeName): readonly [string, string] {
  const pair = `${from}/${to}`;
  const known = changes.get(pair);
  if (known) return known;
  const [a, b] = onSameRays([outlineOf(from), outlineOf(to)]);
  changes.set(pair, [a, b]);
  return [a, b];
}

/** What is on the screen halfway between two forms, and a third one it can go on to. Null when it is no such outline. */
export function shapeFrom(shown: string, to: MaterialShapeName): readonly [string, string] | null {
  if (!shown.startsWith("polygon")) return null;
  const points = [...shown.matchAll(/(-?[\d.]+)% (-?[\d.]+)%/g)].map(([, x, y]): Point => [Number(x), Number(y)]);
  const { center } = outlineOf(to);
  const angles = points.map((point) => angleOf(point, center));
  const [a, b] = onSameRays([{ bends: [], points, angles, center, keys: angles }, outlineOf(to)]);
  return [a, b];
}

/** Several forms for one that goes on turning: all around the middle of the first. None reaches further than that one, or out of the box. */
export function shapesInTurn(names: readonly MaterialShapeName[]): string[] {
  const all = names.map(outlineOf);
  const { center } = all[0];
  const reach = ({ points, center: own }: Outline) => Math.max(...points.map((point) => between(own, point)));
  const room = (from: number, step: number) => (step > 0 ? 100 - from : from) / Math.abs(step);
  const around = all.map((outline): Outline => {
    const steps = outline.points.map(([x, y]): Point => [x - outline.center[0], y - outline.center[1]]);
    const scale = Math.min(1, reach(all[0]) / reach(outline), ...steps.flatMap(([x, y]) => [room(center[0], x), room(center[1], y)]));
    return { ...outline, center, points: steps.map(([x, y]): Point => [center[0] + x * scale, center[1] + y * scale]) };
  });
  return onSameRays(around);
}

/** Two forms, and a rectangle around them that cuts nothing off, not even a shadow. */
export function shapesInBox(one: MaterialShapeName, other: MaterialShapeName) {
  const [far, near] = [105, -5];
  const points: Point[] = [[far, near], [far, far], [near, far], [near, near]];
  const center: Point = [50, 50];
  const angles = points.map((point) => angleOf(point, center));
  const [a, b, box] = onSameRays([outlineOf(one), outlineOf(other), { bends: [], points, angles, center, keys: angles }]);
  return { forms: [a, b] as const, box };
}

/** How far the outline is from its center on so many rays, clockwise from the top. */
export function shapeReach(name: MaterialShapeName, rays: number) {
  const outline = outlineOf(name);
  return { center: outline.center, reach: meet(outline, Array.from({ length: rays }, (_, index) => index / rays * TURN)).map((point) => between(outline.center, point)) };
}

/** For tests: the outline as points, and what every ray has to meet once. */
export const shapeOutline = (name: MaterialShapeName) => { const { points, angles, center } = outlineOf(name); return { points, angles, center }; };
