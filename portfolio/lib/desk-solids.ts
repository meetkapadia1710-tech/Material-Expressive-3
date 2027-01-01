import { BufferAttribute, BufferGeometry, CapsuleGeometry, Color, LatheGeometry, Matrix4, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { shapeReach, type MaterialShapeName } from "@/lib/shapes/material-shapes";

/** What a part of the desk is made of. The scene gives each of them a color role. */
export type Stuff = "floor" | "rug" | "wood" | "drawer" | "soft" | "dark" | "pale" | "keys" | "screen" | "code1" | "code2" | "code3" | "leaf" | "leafDeep" | "pot" | "coffee" | "lamp";
export type Place = [x: number, y: number, z: number];

/** Parts of one body become one mesh with the colors in its corners: one thing to draw, however many parts it has. */
export class Body {
  private readonly parts: { geometry: BufferGeometry; stuff: Stuff }[] = [];
  private ranges: { stuff: Stuff; start: number; count: number }[] = [];
  private geometry: BufferGeometry | null = null;

  /** `turn` in radians around x, then y, then z. */
  add(geometry: BufferGeometry, stuff: Stuff, [x, y, z]: Place = [0, 0, 0], turn?: Place, within?: Matrix4) {
    const matrix = new Matrix4();
    if (turn) {
      const around = (axis: Vector3, angle: number) => new Quaternion().setFromAxisAngle(axis, angle);
      matrix.makeRotationFromQuaternion(around(new Vector3(0, 1, 0), turn[1]).multiply(around(new Vector3(1, 0, 0), turn[0])).multiply(around(new Vector3(0, 0, 1), turn[2])));
    }
    matrix.setPosition(x, y, z);
    if (within) matrix.premultiply(within);
    this.parts.push({ geometry: geometry.applyMatrix4(matrix), stuff });
    return this;
  }

  build() {
    const corners = this.parts.reduce((sum, { geometry }) => sum + geometry.attributes.position.count, 0);
    const [position, normal] = [new Float32Array(corners * 3), new Float32Array(corners * 3)];
    const index: number[] = [];
    let start = 0;
    for (const { geometry, stuff } of this.parts) {
      const { count } = geometry.attributes.position;
      position.set(geometry.attributes.position.array, start * 3);
      normal.set(geometry.attributes.normal.array, start * 3);
      for (let corner = 0; corner < (geometry.index?.count ?? count); corner += 1) index.push(start + (geometry.index?.getX(corner) ?? corner));
      this.ranges.push({ stuff, start, count });
      start += count;
      geometry.dispose();
    }
    this.parts.length = 0;
    const whole = this.geometry = new BufferGeometry();
    whole.setAttribute("position", new BufferAttribute(position, 3));
    whole.setAttribute("normal", new BufferAttribute(normal, 3));
    whole.setAttribute("color", new BufferAttribute(new Float32Array(corners * 3), 3));
    whole.setIndex(index);
    whole.computeBoundingBox();
    return whole;
  }

  paint(colors: Record<Stuff, Color>) {
    const attribute = this.geometry!.attributes.color as BufferAttribute;
    for (const { stuff, start, count } of this.ranges) for (let corner = start; corner < start + count; corner += 1) colors[stuff].toArray(attribute.array, corner * 3);
    attribute.needsUpdate = true;
  }
}

export const box = (width: number, height: number, depth: number, radius = 0.18, steps = 3) =>
  new RoundedBoxGeometry(width, height, depth, steps, Math.min(radius, width / 2.02, height / 2.02, depth / 2.02));
export const ball = (radius: number) => new SphereGeometry(radius, 20, 14);
export const ring = (radius: number, thick: number) => new TorusGeometry(radius, thick, 10, 28);
/** Turned around its middle, from [distance, height] to [distance, height]. */
export const turned = (outline: readonly (readonly [number, number])[], steps = 32) => new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), steps);
/** Round, with soft edges at its foot and its top. */
export const post = (top: number, foot: number, height: number) =>
  turned([[0, 0], [foot * 0.9, 0], [foot, height * 0.06], [top, height * 0.94], [top * 0.93, height], [0, height]]);
/** A round bar from one place to another. */
export function bar(from: Place, to: Place, radius: number) {
  const [a, b] = [new Vector3(...from), new Vector3(...to)];
  const way = b.clone().sub(a);
  const geometry = new CapsuleGeometry(radius, way.length(), 6, 14);
  return geometry.applyMatrix4(new Matrix4().compose(a.addScaledVector(way, 0.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.normalize()), new Vector3(1, 1, 1)));
}

const RAYS = 108;
/** One of Material's forms, blown up like a cushion. `flat`: from 2, a ball, to 7, a tile with soft edges. */
export function cushion(form: MaterialShapeName, radius: number, thick: number, flat: number, rings = 9) {
  const { reach } = shapeReach(form, RAYS);
  const size = radius / Math.max(...reach);
  const position: number[] = [];
  const index: number[] = [];
  for (let level = 0; level <= rings * 2; level += 1) {
    const angle = level / (rings * 2) * Math.PI;
    const out = Math.max(0.001, Math.sin(angle) ** (2 / flat));
    const up = -Math.sign(Math.cos(angle)) * Math.abs(Math.cos(angle)) ** (2 / Math.min(flat, 2.4)) * thick;
    for (let ray = 0; ray < RAYS; ray += 1) {
      const turn = ray / RAYS * Math.PI * 2;
      position.push(Math.sin(turn) * reach[ray] * size * out, Math.cos(turn) * reach[ray] * size * out, up);
      if (level === rings * 2) continue;
      const [here, next] = [level * RAYS + ray, level * RAYS + (ray + 1) % RAYS];
      index.push(here, next + RAYS, next, here, here + RAYS, next + RAYS);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
