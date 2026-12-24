import { afterIntro } from "@/lib/intro-ready";

/** Without a scroll event for this long, the page is at rest. */
const REST_MS = 120;

/** Runs once, when most of the element is on the screen and the page is at rest: a morph redraws on every frame, and so does scrolling. */
export function whenSeen(element: Element, run: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { stop(); run(); }, REST_MS);
  };
  const pause = () => { clearTimeout(timer); removeEventListener("scroll", wait); };
  const observer = new IntersectionObserver(([{ isIntersecting }]) => {
    pause();
    if (!isIntersecting) return;
    addEventListener("scroll", wait, { passive: true });
    wait();
  }, { threshold: 0.6 });
  // Nobody sees it under the loader.
  const cancel = afterIntro(() => observer.observe(element));
  const stop = () => { cancel?.(); pause(); observer.disconnect(); };
  return stop;
}

/** Turns `data-seen="false"` into "true" the first time an element is seen. Its styles do the rest. */
export function mountSeenMarks(root: HTMLElement) {
  const stops = Array.from(root.querySelectorAll<HTMLElement>('[data-seen="false"]'), (element) => whenSeen(element, () => { element.dataset.seen = "true"; }));
  return () => stops.forEach((stop) => stop());
}
