import { Hct, hexFromArgb, QuantizerCelebi, Score } from "@material/material-color-utilities";
import { createDynamicColorRecord } from "./dynamic-colors";

/** Not opaque, so no photo has it. */
const NO_COLOR = 0;

/** The colors that can carry a theme, the best one first, as Material picks them. A photo without any has its most common gray. */
export function seedsFrom(pixels: readonly number[]): string[] {
  const counts = QuantizerCelebi.quantize([...pixels], 128);
  // Colorful pixels count for more. Otherwise the dark hills under a sunset would win over its sky.
  const colorful = new Map([...counts].map(([color, count]) => [color, count * Hct.fromInt(color).chroma]));
  const suitable = Score.score(colorful, { desired: 4, fallbackColorARGB: NO_COLOR });
  if (suitable[0] === NO_COLOR) suitable[0] = [...counts].reduce((most, color) => color[1] > most[1] ? color : most)[0];
  return suitable.map((color) => hexFromArgb(color).toUpperCase());
}

/** The same colors, each with the palette that grows from it. One that would be hard to read is left out. */
export function palettesFrom(pixels: readonly number[]) {
  return seedsFrom(pixels).map(createDynamicColorRecord).filter((palette) => palette !== null);
}
