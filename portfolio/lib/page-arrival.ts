/**
 * What is always below the first screen of a phone has `data-later` (styles/motion.css). It waits
 * at the two moments that count, and is laid out ahead when nothing else happens:
 *
 * - A new page is drawn while the screen stands still. Only its first screen is laid out then;
 *   the rest has its measured height until the page has arrived.
 * - While a finger scrolls. A part that is laid out only then costs the frames it comes in with.
 */
const LATER = "[data-later]:not([data-here])";
const RESTING = '[data-here="resting"]';
/** The move to a new page is over by then, whatever happens. */
const LONGEST_HOLD_MS = 2500;
/** Without a scroll event for this long, the page is at rest. */
const REST_MS = 200;

/** On a large screen nothing waits. */
const isLarge = () => matchMedia("(width >= 840px)").matches;

let release: (() => void) | null = null;

/** Call it right before the new page comes in. */
export function holdLater() {
  release?.();
  if (isLarge()) return;
  const root = document.documentElement;
  const over = new AbortController();
  root.dataset.pageArriving = "";
  const timer = window.setTimeout(() => release?.(), LONGEST_HOLD_MS);
  release = () => {
    over.abort();
    window.clearTimeout(timer);
    delete root.dataset.pageArriving;
    release = null;
  };
  // Whoever is quicker than the page gets what is near the screen at once.
  for (const type of ["pointerdown", "wheel", "keydown"]) window.addEventListener(type, () => release?.(), { passive: true, capture: true, once: true, signal: over.signal });
}

/** The page is in the document and scrolled to its place. A tall screen may show more than a phone. */
export function showFirstScreen() {
  if (!release) return;
  for (const part of document.querySelectorAll<HTMLElement>(LATER)) {
    if (part.getBoundingClientRect().top < window.innerHeight) part.dataset.here = "";
  }
}

/** After a touch the browser may report no idle time for seconds. Hence the limit. */
const whenIdle = (task: () => void) => { if (typeof requestIdleCallback === "function") requestIdleCallback(task, { timeout: REST_MS }); else window.setTimeout(task, 50); };

let running: AbortController | undefined;

/**
 * The page has arrived, or was just opened: the rest is laid out from top to bottom, one part at a
 * time, and only while nobody touches or scrolls the page. From then on the browser must not skip it:
 * after a jump, such as with the End key, a skipped part is empty for one frame, and that counts as a
 * layout shift (CLS up to 0.99).
 */
export function layOutAhead() {
  running?.abort();
  if (isLarge()) return () => {};
  const over = running = new AbortController();
  let touches = false;
  let restsAt = 0;
  const busy = () => { restsAt = performance.now() + REST_MS; };
  const on = (type: string, listener: () => void) => window.addEventListener(type, listener, { passive: true, capture: true, signal: over.signal });
  on("scroll", busy);
  on("pointerdown", () => { touches = true; });
  for (const type of ["pointerup", "pointercancel"]) on(type, () => { touches = false; busy(); });

  const step = () => {
    if (over.signal.aborted) return;
    if (touches || performance.now() < restsAt || document.documentElement.dataset.routeTransition || document.querySelector("dialog[open]")) { window.setTimeout(step, REST_MS); return; }
    const part = document.querySelector<HTMLElement>(`${LATER}, ${RESTING}`);
    if (!part) { release?.(); over.abort(); return; }
    // The tiles of a wall are laid out together.
    const tile = part.dataset.later === "tile";
    const group = tile ? Array.from(part.closest("section")?.querySelectorAll<HTMLElement>(LATER) ?? [part]) : [part];
    for (const one of group) one.dataset.here = "";
    requestAnimationFrame(() => requestAnimationFrame(() => whenIdle(step)));
  };
  whenIdle(step);
  return () => over.abort();
}

/**
 * A dialog opens, and with it the browser works out the styles of the whole page again. Until it
 * closes nobody can scroll, so what is far from the screen may be skipped meanwhile.
 */
export function restBehind(dialog: HTMLDialogElement) {
  if (isLarge()) return;
  const far = Array.from(document.querySelectorAll<HTMLElement>('[data-later]:not([data-later="tile"])[data-here=""]')).filter((part) => {
    const { top, bottom } = part.getBoundingClientRect();
    return top > window.innerHeight * 1.5 || bottom < -window.innerHeight / 2;
  });
  if (!far.length) return;
  for (const part of far) part.dataset.here = "resting";
  dialog.addEventListener("close", () => layOutAhead(), { once: true });
}
