/** How wide each letter of the heading font is in weight 750, from the space to "~", in thousandths of the font size. */
const WIDTHS = [
  213, 354, 443, 680, 624, 862, 708, 264, 370, 370, 470, 599, 286, 319, 286, 400, 656, 432, 573, 575, 613, 590, 598, 525, 598, 598, 286, 286, 599, 599, 599, 565,
  888, 709, 653, 705, 723, 595, 560, 787, 749, 312, 575, 700, 561, 959, 744, 808, 639, 808, 667, 603, 590, 694, 692, 1017, 711, 688, 605, 413, 425, 413, 521, 532,
  425, 597, 648, 572, 647, 587, 388, 646, 625, 289, 289, 601, 282, 956, 625, 619, 648, 647, 436, 515, 415, 625, 573, 825, 559, 567, 513, 405, 323, 405, 599,
];
/** A letter the font does not have comes from another one. */
const OTHER_WIDTH = 700;
/** The letters stand this much closer together than usual, as in `.name` (project-stage.module.css). */
const TRACKING = 45;
/** From one line to the next, in font sizes. The same as in `.name`. */
export const NAME_LINE = 0.92;
/** The browser rounds, and the letters that stand in until the font arrives are not exactly as wide. */
const SPARE = 0.985;
const MOST_LINES = 3;

/** In font sizes. */
export const nameWidth = (text: string) => Array.from(text).reduce((width, letter) => width + (WIDTHS[letter.charCodeAt(0) - 32] ?? OTHER_WIDTH) - TRACKING, 0) / 1000;

/** Every way to spread the words over so many lines, in their order. */
function spreads(words: readonly string[], lines: number): string[][] {
  if (lines === 1) return [[words.join(" ")]];
  return Array.from({ length: words.length - lines + 1 }, (_, index) => spreads(words.slice(index + 1), lines - 1).map((rest) => [words.slice(0, index + 1).join(" "), ...rest])).flat();
}

/** "&" stays with what follows, "/" with what comes before. */
const readsWell = (lines: readonly string[]) => !lines.some((line, index) => line.startsWith("/") || (index < lines.length - 1 && line.endsWith("&")));

/** The lines in which a name is as large as it can be, and that size. The room is 1 wide and `height` high. */
export function fitName(name: string, height: number) {
  const words = name.split(" ");
  let best = { lines: [name], size: 0, width: 0 };
  for (let count = 1; count <= Math.min(MOST_LINES, words.length); count += 1) {
    for (const lines of spreads(words, count).filter(readsWell)) {
      const width = Math.max(...lines.map(nameWidth));
      const size = Math.min(SPARE / width, height / count / NAME_LINE);
      // One more line only for letters that are clearly larger. Among equals, the lines that are most alike.
      if (size > best.size * (count > best.lines.length ? 1.05 : 1) || (size === best.size && width < best.width)) best = { lines, size, width };
    }
  }
  return { lines: best.lines, size: Number(best.size.toFixed(4)) };
}

/** "PlayHub (PickleRage)" is large only up to its other name. */
export function splitName(name: string) {
  const [, main, other] = name.match(/^(.+?) (\(.+\))$/) ?? [];
  return main ? { main, other } : { main: name, other: null };
}
