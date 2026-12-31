import type { MaterialShapeName } from "./shapes/material-shapes";

/** The forms of the coding numbers. The page has an outline for each. */
export const CODING_FORMS: readonly MaterialShapeName[] = ["cookie12", "flower", "softBurst", "clover8", "cookie9", "gem"];

/** A number has to fit on the smallest form. */
const LEAST = 0.42;

/** The sides of forms whose areas are to each other as their counts, in parts of the largest one. */
export function formShares(counts: readonly number[]) {
  const most = Math.max(...counts, 1);
  return counts.map((count) => Math.max(LEAST, Math.sqrt(count / most)));
}
