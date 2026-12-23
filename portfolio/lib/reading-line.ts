/** Material's wave for a progress indicator: 40px long. */
const WAVE_PX = 40;

/** A wave from 0 to `length`, `height` to either side of `middle`. It holds a whole number of half waves, so it ends in its middle. */
export function wavePath(length: number, middle: number, height: number, vertical: boolean) {
  const halves = Math.max(1, Math.round(length / (WAVE_PX / 2)));
  const half = length / halves;
  const point = (along: number, across: number) => (vertical ? [across, along] : [along, across]).map((value) => +value.toFixed(2)).join(" ");
  // A curve of this kind reaches half as far as its control point. `t` mirrors the one before it.
  return `M${point(0, middle)}q${point(half / 2, 2 * height)} ${point(half, 0)}${`t${point(half, 0)}`.repeat(halves - 1)}`;
}

/** The easing that brings the end of the line to each link (`edges`, 0 to 1) at the moment the turn of its section begins (`starts`, in pixels scrolled). */
export function readingEasing(starts: readonly number[], edges: readonly number[], maxScroll: number) {
  const part = (value: number) => Math.min(1, Math.max(0, value));
  return `linear(0, ${starts.map((start, index) => `${part(edges[index]).toFixed(4)} ${(part(start / maxScroll) * 100).toFixed(2)}%`).join(", ")}, 1)`;
}

/**
 * Fits the line beside the links of a `<SectionNav progress>` to them. The browser moves it
 * with the scroll (section-nav.module.css); this only has to run when something changes its size.
 */
export function drawReadingLine(list: HTMLElement, starts: readonly number[], maxScroll: number) {
  const line = list.querySelector<HTMLElement>("[data-reading-line]");
  // Not shown without scroll timelines, or with reduced motion.
  if (!line?.offsetWidth || !starts.length) return;
  const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = line;
  const vertical = offsetHeight > offsetWidth;
  const [from, length, across] = vertical ? [offsetTop, offsetHeight, offsetWidth] : [offsetLeft, offsetWidth, offsetHeight];
  const edges = Array.from(list.querySelectorAll<HTMLElement>("[data-nav-pill]"), (link) => ((vertical ? link.offsetTop : link.offsetLeft) - from) / length);
  const path = line.querySelector("path")!;
  const stroke = parseFloat(getComputedStyle(path).strokeWidth);
  path.setAttribute("d", wavePath(length, across / 2, (across - stroke) / 2, vertical));
  line.style.setProperty("--reading", readingEasing(starts, edges, maxScroll));
}
