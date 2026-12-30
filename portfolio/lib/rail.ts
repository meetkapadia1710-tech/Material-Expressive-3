import { playMotion } from "@/components/motion/motion-tokens";

/** Kept for the next visit. The first script in the head reads it before the first paint (bootstrap-scripts.ts). */
const STORAGE_KEY = "portfolio-rail";
const CHANGE = "portfolio:rail";
const root = () => document.documentElement;

export const isRailOpen = () => root().dataset.rail === "open";
export const watchRail = (onChange: () => void) => {
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
};

const px = (value: number) => `${value.toFixed(1)}px`;

/**
 * Opens the rail wider, with the names beside the icons, or closes it again. The page has
 * its new width at once. Everything then glides there from where it was, so nothing is laid
 * out while it moves. The icons keep their place in both (destination-nav.module.css).
 */
export function setRailOpen(open: boolean, rail: HTMLElement) {
  if (open === isRailOpen()) return;
  const page = document.querySelector<HTMLElement>(".page-surface");
  const brand = document.querySelector<HTMLElement>(".site-header > .brand");
  const tools = document.querySelector<HTMLElement>(".header-tools");
  const names = Array.from(rail.querySelectorAll<HTMLElement>("[data-label]"));
  const pill = rail.querySelector<HTMLElement>("[data-highlighted] [data-nav-pill]");
  const middle = (box?: DOMRect) => box ? (box.left + box.right) / 2 : 0;
  // What is read stays at its height, although the lines above it break in other places: the first text on the screen.
  const reading = window.scrollY > 0 && page
    ? Array.from(page.querySelectorAll<HTMLElement>("h1, h2, h3, h4, p, li")).find((text) => { const { top, height } = text.getBoundingClientRect(); return height > 0 && top >= 0; })
    : undefined;
  const look = () => ({
    rail: rail.offsetWidth, page: middle(page?.getBoundingClientRect()), brand: brand?.getBoundingClientRect().left ?? 0, tools: tools?.getBoundingClientRect().right ?? 0,
    pill: pill?.getBoundingClientRect(), reading: reading?.getBoundingClientRect().top ?? 0,
  });

  const before = look();
  if (open) root().dataset.rail = "open"; else delete root().dataset.rail;
  try { if (open) localStorage.setItem(STORAGE_KEY, "open"); else localStorage.removeItem(STORAGE_KEY); } catch {}
  window.dispatchEvent(new Event(CHANGE));
  if (reading) window.scrollBy({ top: reading.getBoundingClientRect().top - before.reading, behavior: "instant" });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const after = look();
  playMotion(rail, { inlineSize: [px(before.rail), px(after.rail)] }, "--m3-spatial-default");
  for (const [part, way] of [[page, before.page - after.page], [brand, before.brand - after.brand], [tools, before.tools - after.tools]] as const) {
    if (part && way) playMotion(part, { translate: [px(way), "0px"] }, "--m3-spatial-default");
  }
  for (const name of names) {
    playMotion(name, { translate: [open ? "-12px" : "0 -8px", "0"] }, "--m3-spatial-default");
    playMotion(name, { opacity: [0, 1] }, "--m3-effects-slow");
  }
  if (pill && before.pill && after.pill) {
    const { pill: from } = before, { pill: to } = after;
    playMotion(pill, { inset: [[from.top - to.top, to.right - from.right, to.bottom - from.bottom, from.left - to.left].map(px).join(" "), "0px"] }, "--m3-spatial-default", { pseudoElement: "::before" });
  }
}
