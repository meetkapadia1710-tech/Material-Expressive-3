import { playMotion } from "@/components/motion/motion-tokens";

/**
 * A project's card and the panel on its page are the same thing. When the page changes from
 * one to the other, the browser moves the parts they share to their new place: a view
 * transition, like every other page change. motion-runtime.tsx starts it, and the styles are
 * in app/globals.css. An open quick preview takes the part of the card.
 */
export type ProjectPart = "panel" | "shape" | "picture" | "title";

/** Marks one part of a project. Its card, its quick preview and its page mark the same ones. */
export const projectPart = (slug: string, part: ProjectPart) => ({ "data-project": slug, "data-part": part });

/** The project whose card opens or closes between these two pages. */
export function projectBetween(from: string, to: string) {
  const isList = (path: string) => path === "/" || path === "/projects";
  const slug = (path: string) => path.match(/^\/projects\/([^/]+)\/?$/)?.[1];
  return (isList(from) ? slug(to) : isList(to) ? slug(from) : undefined) ?? null;
}

type Parts = Map<ProjectPart, HTMLElement>;
interface Look { corners: string; color: string }

/** The card of a project, or the panel on its page. */
const panelOf = (slug: string) => document.querySelector<HTMLElement>(`main [data-project="${CSS.escape(slug)}"][data-part="panel"]`);

/** The same, on a page that was just drawn: a section around it that the browser still skips is laid out for real. */
function drawnPanelOf(slug: string) {
  const panel = panelOf(slug);
  for (let box = panel; box; box = box.parentElement) {
    if (getComputedStyle(box).getPropertyValue("content-visibility") === "auto") box.style.setProperty("content-visibility", "visible");
  }
  return panel;
}

function isOnScreen(panel: HTMLElement) {
  const { width, top, bottom } = panel.getBoundingClientRect();
  return width > 0 && bottom > 0 && top < innerHeight;
}

/** From the top of the screen, in the layout: a card that is pressed at this moment is a little smaller. */
function topOf(panel: HTMLElement) {
  let top = -window.scrollY;
  for (let box: Element | null = panel; box instanceof HTMLElement; box = box.offsetParent) top += box.offsetTop;
  return top;
}

/** How far down the screen a project was left, to have it there again when the visitor comes back. */
export interface ProjectPlace { slug: string; top: number }

export function placeOfProject(from: string, to: string): ProjectPlace | null {
  const slug = projectBetween(from, to);
  const panel = slug && panelOf(slug);
  return panel && isOnScreen(panel) ? { slug, top: topOf(panel) } : null;
}

export function returnToProject({ slug, top }: ProjectPlace) {
  const panel = drawnPanelOf(slug);
  if (panel?.offsetWidth) window.scrollBy({ top: topOf(panel) - top, behavior: "instant" });
}

/** Null when the panel is not on the screen: then there is nothing to follow. */
function partsOf(slug: string, panel: HTMLElement | null): Parts | null {
  if (!panel || !isOnScreen(panel)) return null;
  const parts: Parts = new Map([["panel", panel]]);
  const dialog = panel.closest("dialog");
  const frame = dialog?.getBoundingClientRect();
  document.querySelectorAll<HTMLElement>(`main [data-project="${CSS.escape(slug)}"]`).forEach((element) => {
    if (element.closest("dialog") !== dialog) return;
    const { top, bottom } = element.getBoundingClientRect();
    // What a dialog has scrolled out of sight would come out of it.
    if (frame && (top < frame.top || bottom > frame.bottom)) return;
    parts.set(element.dataset.part as ProjectPart, element);
  });
  return parts;
}

/** What the browser's picture of a part leaves out. At the edge of a card a picture has the card's corners. */
function lookOf(part: HTMLElement, panel: HTMLElement): Look {
  const own = getComputedStyle(part);
  const outer = getComputedStyle(panel);
  const a = part.getBoundingClientRect();
  const b = panel.getBoundingClientRect();
  const near = (side: "top" | "right" | "bottom" | "left") => Math.abs(a[side] - b[side]) < 2;
  const corners = [
    (near("top") && near("left") ? outer : own).borderTopLeftRadius,
    (near("top") && near("right") ? outer : own).borderTopRightRadius,
    (near("bottom") && near("right") ? outer : own).borderBottomRightRadius,
    (near("bottom") && near("left") ? outer : own).borderBottomLeftRadius,
  ].join(" ");
  return { corners, color: own.backgroundColor };
}

/** One change between a card and its page. */
export class ProjectHandover {
  private slug: string;
  private parts: Parts;
  private looks = new Map<ProjectPart, [Look, Look?]>();
  private animations: Animation[] = [];
  private source: string | undefined;

  private constructor(slug: string, parts: Parts) {
    this.slug = slug;
    this.parts = parts;
    const panel = parts.get("panel")!;
    for (const part of ["panel", "picture"] as const) {
      const element = parts.get(part);
      if (element) this.looks.set(part, [lookOf(element, panel)]);
    }
    this.source = parts.get("picture")?.querySelector("img")?.currentSrc;
    this.name(parts);
  }

  /** Call it while the old page is still there. Null when the change is not between a card and its page. */
  static between(from: string, to: string) {
    const slug = projectBetween(from, to);
    if (!slug) return null;
    // Behind any other dialog the card is dimmed, and stays there.
    const dialog = document.querySelector<HTMLDialogElement>("dialog[open]");
    const isPreview = dialog?.querySelector(`[data-project="${CSS.escape(slug)}"]`);
    const parts = partsOf(slug, dialog ? isPreview ? dialog : null : panelOf(slug));
    if (!parts) return null;
    // In the catalog a card shows its picture or its shape, never both.
    if (from.startsWith("/projects") && to.startsWith("/projects") && parts.has("picture")) parts.delete("shape");
    return new ProjectHandover(slug, parts);
  }

  /** The new page is there. False when the project cannot be seen on it. */
  arrive() {
    const before = this.parts;
    this.finish();
    const found = partsOf(this.slug, drawnPanelOf(this.slug));
    if (!found) return false;
    this.parts = new Map([...found].filter(([part]) => before.has(part)));
    this.looks.forEach((look, part) => {
      const element = this.parts.get(part);
      if (element) look[1] = lookOf(element, found.get("panel")!);
    });
    this.name(this.parts);
    // Until its own file is here, the new picture shows the one that just travelled.
    const picture = this.parts.get("picture")?.querySelector("img");
    if (picture && !picture.complete && this.source) picture.style.background = `url("${this.source}") top / cover no-repeat`;
    return true;
  }

  /** Both pages have been photographed: the browser moves the parts, this does their corners and color. */
  play() {
    this.looks.forEach(([from, to], part) => {
      if (!to) return;
      const play = (frames: PropertyIndexedKeyframes, token: string) => this.animations.push(playMotion(document.documentElement, frames, token, {
        pseudoElement: `::view-transition-image-pair(project-${part})`,
        fill: "both",
      }));
      play({ borderRadius: [from.corners, to.corners] }, "--m3-spatial-default");
      if (part === "panel") play({ backgroundColor: [from.color, to.color] }, "--m3-effects-default");
    });
  }

  /** Two elements with one name would stop the next transition, and an animation left behind would paint over it. */
  finish() {
    this.parts.forEach((element) => element.style.removeProperty("view-transition-name"));
    this.parts = new Map();
    this.animations.forEach((animation) => animation.cancel());
  }

  /** Comes last: after it, every look at the page means a new layout. */
  private name(parts: Parts) {
    parts.forEach((element, part) => element.style.setProperty("view-transition-name", `project-${part}`));
  }
}
