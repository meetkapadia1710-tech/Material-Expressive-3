/** Matched, smooth cubic outlines used by the loader and its early bootstrap. */
const count = 16;
function outline(kind: number): number[] {
  const points: number[] = [];
  for (let index = 0; index < count; index++) {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / count;
    const x = Math.cos(angle), y = Math.sin(angle);
    if (kind === 0) {
      points.push(50 + 45 * Math.sign(x) * Math.pow(Math.abs(x), 2 / 3.4), 50 + 45 * Math.sign(y) * Math.pow(Math.abs(y), 2 / 3.4));
    } else {
      const radius = kind === 1 ? 45 : kind === 2 ? 43 + 3 * Math.sin(3 * angle + 0.5) : 41 + 4 * Math.cos(4 * angle);
      points.push(50 + radius * x, 50 + radius * y);
    }
  }
  return points;
}
export const expressiveShapes = [0, 2, 3].map(outline);

// Corresponding vertices share winding and radial order across all outlines.
export function morphRoundedPolygon(shapes: number[][], progress: number): string {
  const position = Math.max(0, Math.min(1, progress / 100)) * (shapes.length - 1);
  const from = Math.min(shapes.length - 2, Math.floor(position));
  const t = position - from;
  const points = shapes[from].map((value, index) => value + (shapes[from + 1][index] - value) * t);
  const length = points.length / 2;
  const at = (i: number, axis: number) => points[((i + length) % length) * 2 + axis];
  const fmt = (v: number) => Number(v.toFixed(3));
  let path = `M${fmt(at(0, 0))} ${fmt(at(0, 1))}`;
  for (let i = 0; i < length; i++) {
    const next = (i + 1) % length;
    const c1x = at(i, 0) + (at(i + 1, 0) - at(i - 1, 0)) / 6;
    const c1y = at(i, 1) + (at(i + 1, 1) - at(i - 1, 1)) / 6;
    const c2x = at(next, 0) - (at(next + 1, 0) - at(next - 1, 0)) / 6;
    const c2y = at(next, 1) - (at(next + 1, 1) - at(next - 1, 1)) / 6;
    path += `C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(at(next, 0))} ${fmt(at(next, 1))}`;
  }
  return path + 'Z';
}
