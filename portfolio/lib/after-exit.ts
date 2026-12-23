/**
 * Runs `done` once the element's own exit transitions have ended, or at once
 * when it has none (reduced motion, older browsers). Returns a cancel function
 * for an element that opens again before it is gone.
 */
export function afterExit(element: Element, done: () => void): () => void {
  let live = true;
  const running = element.getAnimations?.() ?? [];
  void Promise.allSettled(running.map((animation) => animation.finished)).then(() => { if (live) done(); });
  return () => { live = false; };
}
