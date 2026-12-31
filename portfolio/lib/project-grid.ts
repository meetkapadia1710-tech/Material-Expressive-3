/** Whether each of so many posters has its row to itself. */
export type PosterRow = "wide" | "pair";

/**
 * The first poster is wide and the rest go in pairs. When one would be left alone, it is wide too,
 * after the first pair, so no row has a gap.
 */
export function posterRows(count: number): PosterRow[] {
  const alone = count % 2 === 0 ? Math.min(3, count - 1) : -1;
  return Array.from({ length: count }, (_, index) => index === 0 || index === alone ? "wide" : "pair");
}
