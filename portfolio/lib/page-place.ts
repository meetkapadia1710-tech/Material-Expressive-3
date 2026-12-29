import { isInFront } from "./carousel";
import { drawnPanelOf, isOnScreen, openedBetween, panelOf, projectOf } from "./shared-project";

/** Something on a page, and how far down the screen it was: the card of a project, or a section by its number. */
type PagePart = { top: number } & ({ slug: string } | { section: number });
/** Where a page was left. */
export interface PagePlace { top: number; part?: PagePart | null }

/** From the top of the screen, in the layout: a card that is pressed at this moment is a little smaller. */
function topOf(box: HTMLElement) {
  let top = -window.scrollY;
  for (let parent: Element | null = box; parent instanceof HTMLElement; parent = parent.offsetParent) top += parent.offsetTop;
  return top;
}

const sectionsOfPage = () => Array.from(document.querySelectorAll<HTMLElement>("main section:not(section section, dialog section)"));

/** What lies in the middle of the screen: the last section that begins above it, and the last project card in there. In a carousel that is the one in front. */
function partInMiddle(): PagePart | null {
  const beginsAbove = (box: HTMLElement) => box.offsetHeight > 0 && isInFront(box) && topOf(box) < window.innerHeight / 2;
  const sections = sectionsOfPage();
  const section = sections.findLastIndex(beginsAbove);
  if (section < 0) return null;
  const card = Array.from(sections[section].querySelectorAll<HTMLElement>('[data-part="panel"]')).findLast(beginsAbove);
  return card?.dataset.project ? { slug: card.dataset.project, top: topOf(card) } : { section, top: topOf(sections[section]) };
}

/** Call it while the page is still there. What is opened from it, or closed into it, is the part to come back to: a project, or the end of the page. */
export function placeOf(from: string, to: string): PagePlace {
  // Between two projects: the one that the first page ends with.
  const slug = openedBetween(from, to) ?? projectOf(to);
  const panel = slug && panelOf(slug);
  return { top: window.scrollY, part: panel && isOnScreen(panel) ? { slug, top: topOf(panel) } : partInMiddle() };
}

/** The same part, at the same height. The distance from the top is not enough: sections that nobody has seen yet only have a guessed height. */
export function returnTo({ top, part }: PagePlace) {
  window.scrollTo({ top, behavior: "instant" });
  if (!part) return;
  const box = "slug" in part ? drawnPanelOf(part.slug) : sectionsOfPage()[part.section];
  if (box?.offsetHeight) window.scrollBy({ top: topOf(box) - part.top, behavior: "instant" });
}

const SETTLE_MS = 1000;

/** In the first frames of a page, sections near the screen get their real height. `put` runs again before each of these frames is painted, until the visitor takes over. */
export function whileItSettles(page: Element, put: () => void) {
  const over = new AbortController();
  const heights = new ResizeObserver(put);
  heights.observe(page);
  const timer = window.setTimeout(() => over.abort(), SETTLE_MS);
  over.signal.addEventListener("abort", () => { window.clearTimeout(timer); heights.disconnect(); });
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown", "click"]) window.addEventListener(type, () => over.abort(), { capture: true, passive: true, signal: over.signal });
  return () => over.abort();
}
