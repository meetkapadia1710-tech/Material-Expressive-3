const REVEAL = "[data-reveal]";
/** Items that come in together follow each other, up to this many steps. */
const MAX_STEPS = 5;

/** Below the screen, or in a section that the browser still skips: that one has no size yet. */
const isBelow = ({ boundingClientRect: { top, height } }: IntersectionObserverEntry) => !height || top >= innerHeight;

/**
 * Lets `data-reveal` items rise into place once, when they come in from below
 * (styles/motion.css). Nothing happens before the first scroll. What is on the screen
 * then is left alone for good: the first screen, and with it the largest item.
 */
export function mountScrollReveals(root: HTMLElement) {
  if (!root.querySelector(REVEAL) || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  // Once: afterwards the item is an ordinary one again.
  const done = (item: HTMLElement) => {
    entering.unobserve(item);
    delete item.dataset.revealReady;
    item.style.removeProperty("--reveal-order");
  };
  const entering = new IntersectionObserver((entries) => {
    let order = 0;
    for (const entry of entries) {
      const item = entry.target as HTMLElement;
      const rising = item.dataset.revealReady === "in";
      if (entry.isIntersecting && !rising) {
        item.style.setProperty("--reveal-order", String(Math.min(order++, MAX_STEPS)));
        item.dataset.revealReady = "in";
      // Gone again before it was in place, or jumped over: nobody sees the rest.
      } else if (!entry.isIntersecting && (rising || !isBelow(entry))) done(item);
    }
  });
  // One screen earlier, still out of sight, it moves down to where it will start.
  const near = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (isBelow(entry) && !entry.isIntersecting) continue;
      near.unobserve(entry.target);
      if (!isBelow(entry)) continue;
      (entry.target as HTMLElement).dataset.revealReady = "";
      entering.observe(entry.target);
    }
  }, { rootMargin: "0px 0px 100% 0px" });
  const start = () => root.querySelectorAll(REVEAL).forEach((element) => near.observe(element));
  const onEnd = (event: AnimationEvent) => { if (event.animationName === "m3-reveal") done(event.target as HTMLElement); };
  addEventListener("scroll", start, { once: true, passive: true });
  root.addEventListener("animationend", onEnd);
  return () => {
    removeEventListener("scroll", start);
    root.removeEventListener("animationend", onEnd);
    near.disconnect();
    entering.disconnect();
    root.querySelectorAll<HTMLElement>("[data-reveal-ready]").forEach(done);
  };
}
