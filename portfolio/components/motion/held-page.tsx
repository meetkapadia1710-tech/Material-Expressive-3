"use client";

import { use } from "react";

/**
 * A page change in two steps. React draws the new page while the old one is still there and
 * still answers. Then the new page waits here until the browser has its picture of the old
 * one (motion-runtime.tsx). So the screen only stands still for the swap itself, and never
 * because a page is still loading.
 */
interface Held { path: string; entry: Promise<void>; drawn: () => void }

let held: Held | null = null;

/** Nobody may have to wait for a page that is drawn. After this it comes by itself. */
const LONGEST_WAIT_MS = 2000;

/** Holds back the next page at this path. `onDrawn` runs once React has drawn it. Returns what lets it in. */
export function holdPage(path: string, onDrawn: () => void) {
  let enter = () => {};
  const entry = new Promise<void>((resolve) => { enter = resolve; });
  let told = false;
  const page: Held = { path, entry, drawn: () => {
    if (told) return;
    told = true;
    window.setTimeout(letIn, LONGEST_WAIT_MS);
    queueMicrotask(onDrawn);
  } };
  const letIn = () => {
    if (held === page) held = null;
    enter();
  };
  held = page;
  return letIn;
}

/** The next page is not held back, whichever it is. Call it right before the router gets it. */
export function holdNoPage() { held = null; }

/** The last thing on a page. When React gets here, everything before it is drawn. */
export function HeldPage({ path }: { path: string }) {
  if (held?.path === path) {
    held.drawn();
    use(held.entry);
  }
  return null;
}
