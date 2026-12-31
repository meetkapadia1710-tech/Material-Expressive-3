import { playMotion } from "@/components/motion/motion-tokens";
import { bringToFront } from "./carousel";
import { arriveAs } from "./shapes/change-form";
import type { MaterialShapeName } from "./shapes/material-shapes";

/**
 * A project's card and the panel on its page are the same thing. When the page changes from
 * one to the other, the browser moves the parts they share to their new place: a view
 * transition, like every other page change. motion-runtime.tsx starts it, and the styles are
 * in app/globals.css. An open quick preview takes the part of the card, and so does the next
 * project at the end of a project's page.
 *
 * Contact is opened in the same way, from the color that the other pages end in (page-end.tsx).
 */
export type ProjectPart = "panel" | "shape" | "picture" | "title";

/** Marks one part of a project. Its card, its quick preview and its page mark the same ones. */
export const projectPart = (slug: string, part: ProjectPart) => ({ "data-project": slug, "data-part": part });

const CONTACT = "contact";
/** The panel that Contact begins with, and the end of a page that leads there. */
export const contactPart = (part: ProjectPart) => projectPart(CONTACT, part);
const isContact = (path: string) => path === "/contact";

/** The project a page is about. */
export const projectOf = (path: string) => path.match(/^\/projects\/([^/]+)\/?$/)?.[1] ?? null;

/** The project whose card opens or closes between these two pages. */
export function projectBetween(from: string, to: string) {
  const isList = (path: string) => path === "/" || path === "/projects";
  return isList(from) ? projectOf(to) : isList(to) ? projectOf(from) : null;
}

/** What opens or closes between these two pages: a project from its card, or Contact. */
export const openedBetween = (from: string, to: string) => projectBetween(from, to) ?? (isContact(from) || isContact(to) ? CONTACT : null);

type Parts = Map<ProjectPart, HTMLElement>;
/** `over`: how far it reaches over the edges of the panel, clockwise from the top. Below 0 it stays inside. */
interface Look { corners: string; color: string; over: number[] }

const onPage = (slug: string) => `:is(main, footer) [data-project="${CSS.escape(slug)}"]`;

/** The card of a project, or the panel on its page. */
export const panelOf = (slug: string) => document.querySelector<HTMLElement>(`${onPage(slug)}[data-part="panel"]`);

/** The same, on a page that was just drawn: a section around it that the browser still skips is laid out for real, and a carousel brings it to the front. */
export function drawnPanelOf(slug: string) {
  const panel = panelOf(slug);
  for (let box = panel; box; box = box.parentElement) {
    if (getComputedStyle(box).getPropertyValue("content-visibility") !== "visible") box.style.setProperty("content-visibility", "visible");
  }
  if (panel) bringToFront(panel);
  return panel;
}

function isVisible(box: Element) {
  const { width, top, bottom } = box.getBoundingClientRect();
  return width > 0 && bottom > 0 && top < innerHeight;
}

/** What is around it is asked first. If the browser still skips that, it would be laid out only for the answer. */
export function isOnScreen(panel: HTMLElement) {
  const around = panel.closest("[data-later]");
  return (!around || isVisible(around)) && isVisible(panel);
}

/**
 * The same between two projects: the page of one ends with the other. `left` is the project that
 * was opened from the page that comes now, on the way back to it.
 */
function neighborBetween(from: string, to: string, left?: string) {
  const [here, there] = [projectOf(from), projectOf(to)];
  return !here || !there ? null : left === here ? here : there;
}

/** Null when the panel is not on the screen: then there is nothing to follow. */
function partsOf(slug: string, panel: HTMLElement | null): Parts | null {
  if (!panel || !isOnScreen(panel)) return null;
  const parts: Parts = new Map([["panel", panel]]);
  const dialog = panel.closest("dialog");
  const frame = dialog?.getBoundingClientRect();
  document.querySelectorAll<HTMLElement>(onPage(slug)).forEach((element) => {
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
  return { corners, color: own.backgroundColor, over: [b.top - a.top, a.right - b.right, a.bottom - b.bottom, b.left - a.left] };
}

/** One change between a card, the next project or the end of a page, and the page it opens. */
export class ProjectHandover {
  private slug: string;
  private parts: Parts;
  private looks = new Map<ProjectPart, [Look, Look?]>();
  private animations: Animation[] = [];
  private source: string | undefined;
  /** The page that comes is the one that opens. */
  readonly opens: boolean;
  /** A card on Home has its shape on the picture, a page and a poster behind it. */
  private swaps: boolean;

  private constructor(slug: string, parts: Parts, opens: boolean, swaps: boolean) {
    this.slug = slug;
    this.parts = parts;
    this.opens = opens;
    this.swaps = swaps;
    const panel = parts.get("panel")!;
    for (const part of ["panel", "picture", "shape"] as const) {
      const element = parts.get(part);
      if (element) this.looks.set(part, [lookOf(element, panel)]);
    }
    this.source = parts.get("picture")?.querySelector("img")?.currentSrc;
    // Pressed, the form has turned. On its page it turns back.
    const { change } = parts.get("shape")?.querySelector<HTMLElement>("[data-change]")?.dataset ?? {};
    if (opens && change) arriveAs(change as MaterialShapeName);
    this.name(parts);
  }

  /** Call it while the old page is still there. Null when nothing opens or closes between the two pages. */
  static between(from: string, to: string, left?: string) {
    const card = projectBetween(from, to);
    const slug = openedBetween(from, to) ?? neighborBetween(from, to, left);
    if (!slug) return null;
    // Behind any other dialog the card is dimmed, and stays there.
    const dialog = document.querySelector<HTMLDialogElement>("dialog[open]");
    const isPreview = dialog?.querySelector(`[data-project="${CSS.escape(slug)}"]`);
    const panel = panelOf(slug);
    if (panel && !dialog) bringToFront(panel);
    const parts = partsOf(slug, dialog ? isPreview ? dialog : null : panel);
    if (!parts) return null;
    // In the catalog a poster shows both, like the page. Any other card shows its picture or its shape.
    const inCatalog = [from, to].includes("/projects");
    if (card && inCatalog && parts.has("picture") && !panel?.hasAttribute("data-poster")) parts.delete("shape");
    return new ProjectHandover(slug, parts, isContact(to) || projectOf(to) === slug, Boolean(card) && !inCatalog);
  }

  /** The new page is there. False when what they share cannot be seen on it. */
  arrive() {
    const before = this.parts;
    this.finish();
    // The end of a page is on the screen only if the page opens there, and then it is drawn (lib/page-place.ts).
    const found = partsOf(this.slug, this.slug === CONTACT ? panelOf(CONTACT) : drawnPanelOf(this.slug));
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
    const play = (pseudoElement: string, frames: PropertyIndexedKeyframes, token: string) => this.animations.push(playMotion(document.documentElement, frames, token, { pseudoElement, fill: "both" }));
    const panel = this.looks.get("panel");
    this.looks.forEach(([from, to], part) => {
      if (!to) return;
      const pair = `::view-transition-image-pair(project-${part})`;
      play(pair, { borderRadius: [from.corners, to.corners] }, "--m3-spatial-default");
      if (part === "panel") play(pair, { backgroundColor: [from.color, to.color] }, "--m3-effects-default");
      // The moving panel cuts a form off at its edge, as it does at rest. In pixels both change at the same pace.
      if (part === "shape" && [...from.over, ...to.over].some((px) => px > 1)) {
        const cut = ({ over }: Look, corners = "0") => `inset(${over.map((px) => `${px.toFixed(1)}px`).join(" ")} round ${corners})`;
        play(pair, { clipPath: [cut(from, panel?.[0].corners), cut(to, panel?.[1]?.corners)] }, "--m3-spatial-default");
      }
    });
    // A poster's picture is cut to a form. What the page showed around that has to go.
    if (!this.opens && this.parts.get("panel")?.hasAttribute("data-poster") && this.parts.has("picture")) play("::view-transition-old(project-picture)", { opacity: [1, 0] }, "--m3-effects-default");
    // It changes sides while one shape fades into the other.
    if (this.swaps && this.parts.has("shape") && this.parts.has("picture")) {
      const [from, to] = this.opens ? [4, 2] : [2, 4];
      play("::view-transition-group(project-shape)", { zIndex: [from, from, to, to], offset: [0, 0.4, 0.4, 1] }, "--m3-effects-default");
    }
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
