import { Box3, Color, DirectionalLight, Group, HemisphereLight, Matrix4, Mesh, MeshStandardMaterial, OrthographicCamera, PCFShadowMap, Ray, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { ball, bar, Body, box, cushion, post, ring, turned, type Place, type Stuff } from "./desk-solids";

/** What can be pressed on the desk. */
export type DeskThing = "books" | "case" | "screen" | "camera" | "plant";
export const DESK_THINGS: readonly DeskThing[] = ["books", "case", "screen", "camera", "plant"];

/** The height of the table, and where the floor lies. One unit is about 10 cm. */
const TABLE = 4.65;
/** From where one sees it first, and as it comes in. */
const VIEW = { turn: -0.62, tilt: 0.5 };
const START = { turn: -1.9, size: 0.55 };
const TILTS = [0.26, 0.86] as const;
/** The room it needs around its middle while it turns, in units: to a side, up and down. */
const ROOM = { side: 9.9, up: 10.4, down: 5.4 };
/** And in pixels, for the name above it. */
const NAME_ROOM = 56;
/** How high a thing hops when it is meant. */
const HOP = 0.55;
/** Above a thing, for its name. */
const NAME_GAP = 0.5;

const flat = -Math.PI / 2;

/** The bodies of the desk. They take about 60 ms together, so at every `yield` something else may come in between. */
export const makers: Record<"room" | DeskThing, () => Generator<void, Body>> = {
  *room() {
    const body = new Body();
    body.add(box(15, 0.7, 11, 0.34), "floor", [0, -0.35, 0]).add(cushion("cookie9", 4.3, 0.22, 7), "rug", [-0.2, 0, 2.1], [flat, 0, 0]);
    yield;
    // The table and its drawers.
    body.add(box(11, 0.5, 4.6, 0.24), "wood", [0, 4.4, -2.4]);
    for (const x of [-4.9, 4.9]) for (const z of [-4.2, -0.6]) body.add(post(0.3, 0.22, 4.3), "wood", [x, 0, z]);
    body.add(box(2.6, 2.6, 3.8, 0.3), "drawer", [3.3, 2.8, -2.4]);
    for (const y of [2.25, 3.4]) body.add(box(0.9, 0.2, 0.2, 0.1), "wood", [3.3, y, -0.42]);
    yield;
    // Keyboard, mouse and coffee.
    body.add(box(3.5, 0.22, 1.25, 0.1), "pale", [-0.8, TABLE + 0.11, -1.1]);
    const cap = box(0.25, 0.12, 0.22, 0.05, 1);
    for (let row = 0; row < 4; row += 1) for (let key = 0; key < 11; key += 1) {
      body.add(cap.clone(), (key * 7 + row * 5) % 13 === 0 ? "soft" : "keys", [-0.8 + (key - 5) * 0.3, TABLE + 0.27, -1.1 + (row - 1.5) * 0.27]);
    }
    body.add(cushion("circle", 0.34, 0.19, 2.4, 5), "soft", [1.55, TABLE + 0.14, -1], [flat, 0, 0]);
    body.add(post(0.42, 0.36, 0.85), "soft", [2.3, TABLE, -1.25]).add(ring(0.25, 0.085), "soft", [2.72, TABLE + 0.45, -1.25]).add(turned([[0.35, 0], [0, 0.005]]), "coffee", [2.3, TABLE + 0.86, -1.25]);
    cap.dispose();
    yield;
    // The lamp.
    const lamp: Place = [-4.6, TABLE, -3.3];
    const at = ([x, y, z]: Place): Place => [lamp[0] + x, lamp[1] + y, lamp[2] + z];
    body.add(post(0.6, 0.66, 0.18), "soft", lamp).add(bar(at([0, 0.1, 0]), at([-0.5, 2.2, 0]), 0.09), "soft").add(bar(at([-0.5, 2.2, 0]), at([0.9, 3.3, 0.1]), 0.09), "soft");
    body.add(turned([[0.85, 0], [0.3, 0.62], [0.16, 0.7], [0, 0.72]]), "soft", at([1.05, 2.72, 0.15]), [0, 0, 0.25]).add(turned([[0, 0.5], [0.26, 0.5], [0.81, 0]]), "lamp", at([1.05, 2.71, 0.15]), [0, 0, 0.25]);
    yield;
    // The chair, turned a little.
    const chair = new Matrix4().makeRotationY(0.5).setPosition(-0.9, 0, 2);
    body.add(cushion("cookie4", 1.65, 0.36, 4), "soft", [0, 2.5, 0], [flat, 0, 0], chair).add(cushion("clover4", 1.55, 0.31, 4), "soft", [0, 4.55, 1.5], [0.12, 0, 0], chair);
    yield;
    body.add(post(0.18, 0.18, 2.3), "dark", [0, 0.3, 0], undefined, chair).add(box(0.3, 1.7, 0.22, 0.1), "dark", [0, 3.1, 1.62], undefined, chair);
    for (let foot = 0; foot < 5; foot += 1) {
      const turn = foot / 5 * Math.PI * 2;
      const [x, z] = [Math.cos(turn), Math.sin(turn)];
      yield;
      body.add(box(1.5, 0.22, 0.3, 0.1), "dark", [x * 0.7, 0.42, z * 0.7], [0, -turn, 0], chair).add(ball(0.2), "dark", [x * 1.4, 0.28, z * 1.4], undefined, chair);
    }
    return body;
  },
  *screen() {
    const body = new Body();
    const within = new Matrix4().makeRotationY(0.06).setPosition(-0.6, TABLE, -3.1);
    body.add(box(5.6, 3.5, 0.4, 0.24), "dark", [0, 2.6, 0], undefined, within).add(box(0.5, 1.2, 0.3, 0.12), "dark", [0, 0.6, -0.1], undefined, within).add(box(2, 0.16, 1.1, 0.08), "dark", [0, 0.08, 0], undefined, within);
    body.add(box(5.2, 3.1, 0.1, 0.05), "screen", [0, 2.6, 0.17], undefined, within).add(cushion("cookie9", 0.5, 0.1, 5, 5), "soft", [0, 2.6, -0.2], undefined, within);
    yield;
    // Lines of code: what each is made of, where it begins and how long it is.
    const code: readonly (readonly [Stuff, number, number])[][] = [
      [["code1", 0, 1.25]], [["code2", 0, 2.1], ["code3", 2.25, 0.95]], [["code3", 0.35, 1.65]], [["code1", 0.35, 0.95], ["code2", 1.45, 1.8]],
      [["code2", 0.7, 2.35]], [["code1", 0.7, 1.25], ["code3", 2.1, 0.7]], [["code2", 0.35, 0.6]], [["code3", 0, 1]],
    ];
    for (const [row, line] of code.entries()) {
      for (const [stuff, from, long] of line) body.add(box(long, 0.17, 0.05, 0.085, 2), stuff, [-2.3 + from + long / 2, 3.77 - row * 0.33, 0.225], undefined, within);
      yield;
    }
    return body;
  },
  *books() {
    const body = new Body();
    let top = TABLE;
    for (const [stuff, width, thick, turn] of [["floor", 1.9, 0.34, 0.1], ["soft", 1.75, 0.3, -0.14], ["pale", 1.6, 0.36, 0.2]] as const) {
      body.add(box(width, thick, 1.3, 0.1), stuff, [4.1, top + thick / 2, -3.2], [0, turn, 0]);
      top += thick;
      yield;
    }
    return body;
  },
  *camera() {
    const within = new Matrix4().makeRotationY(-0.25).setPosition(-3.35, TABLE, -1.05);
    const body = new Body().add(box(1.25, 0.8, 0.55, 0.16), "dark", [0, 0.4, 0], undefined, within);
    yield;
    return body.add(box(0.34, 0.18, 0.3, 0.06), "wood", [-0.3, 0.86, 0], undefined, within)
      .add(post(0.31, 0.33, 0.36), "wood", [0, 0.4, 0.24], [Math.PI / 2, 0, 0], within).add(post(0.21, 0.21, 0.06), "pale", [0, 0.4, 0.58], [Math.PI / 2, 0, 0], within);
  },
  *case() {
    const within = new Matrix4().makeRotationY(0.5).setPosition(-5.3, 0, 3.2);
    const body = new Body().add(box(2.5, 1.8, 0.75, 0.26), "wood", [0, 0.92, 0], undefined, within);
    yield;
    return body.add(box(2.54, 0.2, 0.79, 0.1), "drawer", [0, 1.15, 0], undefined, within)
      .add(box(0.42, 0.42, 0.9, 0.12), "drawer", [0, 1.1, 0], undefined, within).add(ring(0.4, 0.1), "dark", [0, 1.82, 0], undefined, within);
  },
  *plant() {
    const body = new Body().add(post(0.95, 0.7, 1.5), "pot", [5.7, 0, 2.6]);
    yield;
    for (let leaf = 0; leaf < 9; leaf += 1) {
      const turn = leaf * 2.4;
      const inner = leaf / 9;
      const out = 0.95 - inner * 0.75;
      const shape = ball(1).scale(0.42, 1.25 - inner * 0.2, 0.14).rotateZ(-0.75 + inner * 0.6).rotateY(-turn);
      body.add(shape, leaf % 3 ? "leaf" : "leafDeep", [5.7 + Math.cos(turn) * out, 2.3 + inner * 1.1, 2.6 + Math.sin(turn) * out]);
    }
    return body;
  },
};

/** Any color that CSS knows, as three numbers. */
function reader() {
  const context = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!;
  return (style: CSSStyleDeclaration, name: string) => {
    context.fillStyle = style.getPropertyValue(name).trim() || "#888";
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
    return new Color(`rgb(${red}, ${green}, ${blue})`);
  };
}
const readColor = typeof document === "undefined" ? null : reader();

/** The colors of the page's own pair and of the palette, from the panel the desk stands on. */
function colorsOf(panel: Element): Record<Stuff, Color> {
  const style = getComputedStyle(panel);
  const read = (name: string) => readColor!(style, name);
  const { theme, colorPalette } = document.documentElement.dataset;
  const dark = theme === "dark";
  const [primary, soft, secondary, tertiary, pale] = ["--color-primary", "--color-primary-container", "--color-secondary", "--color-tertiary", "--color-tertiary-container"].map(read);
  const ink = read(dark ? "--color-surface-container-lowest" : "--color-inverse-surface");
  const white = read("--color-on-primary");
  // A palette made from one color has a dark panel in the light too. Its strong colors are as dark, so the desk gets lighter ones.
  if (colorPalette === "seed" && !dark) {
    const lit = (color: Color, by: number) => color.clone().lerp(white, by);
    const [sand, leaf] = [lit(pale, 0.55), lit(read("--color-secondary-container"), 0.5)];
    return {
      floor: read("--color-inverse-primary"), rug: read("--form"), wood: sand, drawer: pale, pot: pale, soft: leaf, dark: ink,
      pale: lit(soft, 0.6), keys: white, coffee: ink, lamp: white, screen: soft, code1: white, code2: read("--color-inverse-primary"), code3: lit(pale, 0.7),
      leaf: lit(read("--color-secondary-container"), 0.2), leafDeep: read("--color-secondary-container"),
    };
  }
  return {
    floor: read("--form"), rug: read("--stage"), wood: tertiary, drawer: pale, pot: pale, soft: secondary, dark: ink,
    pale: dark ? read("--color-on-surface-variant") : soft, keys: read("--color-surface-bright"), coffee: ink.clone().lerp(tertiary, 0.25), lamp: read("--color-surface-bright").lerp(secondary, 0.2),
    // In the dark the strong colors are the light ones. Upright surfaces get less light, and a screen shines.
    screen: (dark ? soft : primary).clone().multiplyScalar(1.3), code1: secondary, code2: dark ? primary : soft, code3: dark ? tertiary : pale,
    leaf: secondary.clone().lerp(ink, 0.42), leafDeep: secondary.clone().lerp(ink, 0.62),
  };
}

/** Material's springs for position, size and shape: the default one and the slow one. */
const SPRINGS = { default: [380, 0.8], slow: [200, 0.8] } as const;
class Spring {
  speed = 0;
  target: number;
  constructor(public value: number, private readonly kind: keyof typeof SPRINGS = "default") { this.target = value; }
  step(seconds: number) {
    const [stiffness, ratio] = SPRINGS[this.kind];
    this.speed += (stiffness * (this.target - this.value) - 2 * ratio * Math.sqrt(stiffness) * this.speed) * seconds;
    this.value += this.speed * seconds;
  }
  get rests() { return Math.abs(this.target - this.value) < 0.0006 && Math.abs(this.speed) < 0.006; }
  end() { this.value = this.target; this.speed = 0; }
}

export interface DeskScene {
  /** It grows and turns to where one sees it from. */
  enter(): void;
  resize(): void;
  paint(): void;
  /** The thing below this point of the canvas. */
  thingAt(x: number, y: number): DeskThing | null;
  /** This one hops. */
  point(thing: DeskThing | null): void;
  /** Follows the pointer at once, in radians. */
  drag(turn: number, tilt: number): void;
  /** After a drag: how fast it still turns. */
  release(speed: number): void;
  /** Turns on by this much, with a spring. */
  turn(by: number): void;
  dispose(): void;
}

/** As long as the desk works before it lets something else in. A slow phone takes about six times as long. */
const PIECE_MS = 4;
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
/** The names of what draws without a graphics card. */
const NO_CARD = /swiftshader|llvmpipe|softpipe|software|basic render/i;
/** In front of the middle and behind it, in pixels. */
const DEPTH = 2000;
/** The longest step of a spring. */
const STEP = 1 / 240;
const MAX_PIXELS = 2;

/**
 * The desk on About, drawn with WebGL. Nothing runs while nothing moves: a picture is drawn only when
 * a spring, a drag, the size or the colors change something. `onFrame` tells where the name of each thing stands.
 * Gives back null when the computer has no graphics card for it, or when `gone` is aborted on the way.
 */
export async function createDesk(canvas: HTMLCanvasElement, panel: Element, { gone, still, onFrame }: {
  gone: AbortSignal;
  still: () => boolean;
  onFrame: (places: Record<DeskThing, { x: number; y: number }>) => void;
}): Promise<DeskScene | null> {
  await pause();
  if (gone.aborted) return null;
  // Drawn by the processor, every picture would take longer than a frame.
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
  if (!context) return null;
  // Chrome does not always say so itself.
  const card = context.getExtension("WEBGL_debug_renderer_info");
  if (NO_CARD.test(String(context.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : context.RENDERER)))) { context.getExtension("WEBGL_lose_context")?.loseContext(); return null; }
  await pause();
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -60, 60);
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
  const tilted = new Group();
  const turning = new Group();
  tilted.add(turning);
  const light = new DirectionalLight("#fff", 2.5);
  light.position.set(-5, 10, 9);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.radius = 5;
  light.shadow.normalBias = 0.04;
  light.shadow.bias = -0.0008;
  Object.assign(light.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: -12, far: 40 });
  scene.add(tilted, light, new HemisphereLight("#fff", "#cbb", 1.75));

  const bodies: Body[] = [];
  const things = new Map<DeskThing, { mesh: Mesh; box: Box3; hop: Spring; top: Vector3 }>();
  const free = () => {
    turning.traverse((object) => { if (object instanceof Mesh) object.geometry.dispose(); });
    material.dispose();
    light.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
  await pause();
  let since = performance.now();
  for (const name of ["room", ...DESK_THINGS] as const) {
    const making = makers[name]();
    let made = making.next();
    while (!made.done) {
      if (performance.now() - since > PIECE_MS) { await pause(); since = performance.now(); }
      if (gone.aborted) { free(); return null; }
      made = making.next();
    }
    const body = made.value;
    const mesh = new Mesh(body.build(), material);
    mesh.castShadow = mesh.receiveShadow = true;
    bodies.push(body);
    turning.add(mesh);
    if (name === "room") continue;
    const around = mesh.geometry.boundingBox!.clone();
    const middle = around.getCenter(new Vector3());
    things.set(name, { mesh, box: around.clone().expandByScalar(0.25), hop: new Spring(0), top: new Vector3(middle.x, around.max.y + NAME_GAP, middle.z) });
  }

  const turn = new Spring(VIEW.turn, "slow");
  const tilt = new Spring(VIEW.tilt, "slow");
  const size = new Spring(1, "slow");
  const all = () => [turn, tilt, size, ...Array.from(things.values(), ({ hop }) => hop)];
  let [width, height, unit, middle] = [1, 1, 1, 0];
  let frame = 0;
  let last = 0;

  const paint = () => { const colors = colorsOf(panel); for (const body of bodies) body.paint(colors); };
  const draw = () => {
    turning.rotation.y = turn.value;
    tilted.rotation.x = tilt.value;
    tilted.scale.setScalar(unit * size.value);
    tilted.position.y = middle;
    for (const { mesh, hop } of things.values()) mesh.position.y = hop.value;
    scene.updateMatrixWorld();
    renderer.render(scene, camera);
    const places = {} as Record<DeskThing, { x: number; y: number }>;
    for (const [name, { mesh, top }] of things) {
      const { x, y } = top.clone().applyMatrix4(mesh.matrixWorld);
      places[name] = { x: x + width / 2, y: height / 2 - y };
    }
    onFrame(places);
  };
  const tick = (time: number) => {
    const moving = all().filter((spring) => !spring.rests);
    const seconds = Math.min(0.05, last ? (time - last) / 1000 : STEP * 2);
    last = time;
    const steps = Math.ceil(seconds / STEP);
    for (const spring of moving) {
      for (let step = 0; step < steps; step += 1) spring.step(seconds / steps);
      if (spring.rests) spring.end();
    }
    draw();
    frame = all().some((spring) => !spring.rests) ? requestAnimationFrame(tick) : 0;
    if (!frame) last = 0;
  };
  /** One picture soon, and more for as long as something moves. */
  const move = () => {
    if (still()) for (const spring of all()) spring.end();
    frame ||= requestAnimationFrame(tick);
  };
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    [width, height] = [box.width, box.height];
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MAX_PIXELS));
    renderer.setSize(width, height, false);
    Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2, near: -DEPTH, far: DEPTH });
    camera.updateProjectionMatrix();
    unit = Math.min(width / (2 * ROOM.side), (height - NAME_ROOM) / (ROOM.up + ROOM.down));
    // Its middle is the floor, and above it there is more than below.
    middle = -((ROOM.up - ROOM.down) * unit + NAME_ROOM) / 2;
    // The light and its shadow are as large as the desk.
    light.position.set(-5 * unit, 10 * unit + middle, 9 * unit);
    light.target.position.set(0, middle, 0);
    light.target.updateMatrixWorld();
    Object.assign(light.shadow.camera, { left: -11.5 * unit, right: 11.5 * unit, top: 11.5 * unit, bottom: -11.5 * unit, near: 0.1, far: 32 * unit });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.normalBias = 0.04 * unit;
  };

  await pause();
  resize();
  paint();
  scene.updateMatrixWorld();
  await pause();
  await renderer.compileAsync(scene, camera);
  // The first picture is the expensive one. Nobody sees it yet.
  await pause();
  if (gone.aborted) { free(); return null; }
  draw();
  await pause();
  if (gone.aborted) { free(); return null; }

  const caster = new Raycaster();
  return {
    enter() {
      if (!still()) { turn.value = START.turn; size.value = START.size; }
      move();
    },
    // At once: a canvas with another size is empty until it is drawn.
    resize() { resize(); draw(); },
    // At once too: the next picture of the page is the one that the change of theme shows.
    paint() { paint(); draw(); },
    thingAt(x, y) {
      caster.setFromCamera(new Vector2(x / width * 2 - 1, 1 - y / height * 2), camera);
      // It starts at the camera, in the middle of everything. Begin in front of it all.
      caster.ray.origin.addScaledVector(caster.ray.direction, -DEPTH);
      let found: DeskThing | null = null;
      let nearest = Infinity;
      const ray = new Ray().copy(caster.ray).applyMatrix4(turning.matrixWorld.clone().invert());
      for (const [name, { box: around }] of things) {
        const hit = ray.intersectBox(around, new Vector3());
        const far = hit?.distanceTo(ray.origin) ?? Infinity;
        if (far < nearest) [found, nearest] = [name, far];
      }
      return found;
    },
    point(thing) {
      for (const [name, { hop }] of things) hop.target = name === thing ? HOP : 0;
      move();
    },
    drag(by, up) {
      turn.value = turn.target = turn.value + by;
      tilt.value = tilt.target = Math.min(TILTS[1], Math.max(TILTS[0], tilt.value + up));
      turn.speed = tilt.speed = 0;
      move();
    },
    release(speed) {
      turn.speed = speed;
      turn.target = turn.value + speed * 0.18;
      tilt.target = VIEW.tilt;
      move();
    },
    turn(by) { turn.target += by; move(); },
    dispose() { cancelAnimationFrame(frame); free(); },
  };
}
