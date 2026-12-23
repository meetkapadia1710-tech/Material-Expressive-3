const REVEAL = "[data-reveal]";

/**
 * Gets `data-reveal` items ready for their scroll animation (styles/motion.css) while
 * they are still below the screen. Nothing happens before the first scroll. What is on
 * the screen then is left alone for good: the first screen, and with it the largest item.
 */
export function mountScrollReveals(root: HTMLElement) {
  if (!CSS.supports("animation-timeline: view()") || !root.querySelector(REVEAL)) return () => {};
  const done = (element: HTMLElement) => { delete element.dataset.revealReady; };
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      const onScreenOrPast = boundingClientRect.top < innerHeight;
      if (!onScreenOrPast && !isIntersecting) continue;
      observer.unobserve(target);
      if (!onScreenOrPast) (target as HTMLElement).dataset.revealReady = "";
    }
  }, { rootMargin: "0px 0px 100% 0px" });
  const start = () => root.querySelectorAll(REVEAL).forEach((element) => observer.observe(element));
  // Once: after the last frame the item is an ordinary one again.
  const onEnd = (event: AnimationEvent) => { if (event.animationName === "m3-reveal") done(event.target as HTMLElement); };
  addEventListener("scroll", start, { once: true, passive: true });
  root.addEventListener("animationend", onEnd);
  return () => {
    removeEventListener("scroll", start);
    root.removeEventListener("animationend", onEnd);
    observer.disconnect();
    root.querySelectorAll<HTMLElement>("[data-reveal-ready]").forEach(done);
  };
}
