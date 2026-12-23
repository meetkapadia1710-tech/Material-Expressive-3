/** How many cards share a card's row: the whole row, two or three. */
export type ProjectColumns = 1 | 2 | 3;

/**
 * The first project is wide. The rest go in pairs, and an odd count gets one
 * row of three, second where possible, so no card is ever left alone in a row.
 */
export function projectColumns(count: number): ProjectColumns[] {
  const rest = count - 1;
  if (rest < 1) return count === 1 ? [1] : [];
  if (rest === 1) return [1, 1];
  const start = rest === 3 ? 0 : 2;
  const trio = (index: number) => rest % 2 === 1 && index >= start && index < start + 3;
  return [1, ...Array.from({ length: rest }, (_, index): ProjectColumns => (trio(index) ? 3 : 2))];
}
