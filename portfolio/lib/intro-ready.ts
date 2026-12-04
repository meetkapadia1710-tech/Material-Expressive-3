export function afterIntro(callback: () => void) {
  if (document.documentElement.dataset.introPending) {
    window.addEventListener("portfolio-intro-finish", callback, { once: true });
    return () => window.removeEventListener("portfolio-intro-finish", callback);
  }
  callback();
  return undefined;
}
