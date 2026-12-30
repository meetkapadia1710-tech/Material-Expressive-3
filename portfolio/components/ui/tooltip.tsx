"use client";

import { useEffect } from "react";

/** Also the length of a long press. */
const SHOW_AFTER_MS = 500;
/** Time to move the pointer onto the tooltip. */
const LEAVE_MS = 150;
const STAY_AFTER_TOUCH_MS = 1500;
const GAP = 4;
const EDGE = 8;

const controlAt = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLElement>("[data-tooltip]") : null;

function startTooltips() {
  if (!("popover" in HTMLElement.prototype)) return;
  const events = new AbortController();
  const tip = document.createElement("div");
  tip.className = "m3-tooltip";
  tip.role = "tooltip";
  tip.popover = "manual";

  let timer: ReturnType<typeof setTimeout> | undefined;
  /** The control being pointed at, and the one the tooltip is showing for. */
  let over: HTMLElement | null = null;
  let shown: HTMLElement | null = null;
  let longPress = false;

  const later = (run: () => void, delay: number) => { clearTimeout(timer); timer = setTimeout(run, delay); };
  const hide = () => {
    clearTimeout(timer);
    shown = null;
    if (tip.matches(":popover-open")) tip.hidePopover();
  };
  const show = (control: HTMLElement) => {
    hide();
    // What a control has opened says enough.
    if (!control.isConnected || control.matches("details[open] > summary")) return;
    tip.textContent = control.dataset.tooltip ?? "";
    // A modal dialog makes everything outside it unreachable, the tooltip too.
    (control.closest("dialog") ?? document.body).append(tip);
    tip.showPopover();
    const box = control.getBoundingClientRect();
    // In a column it would cover the next control, so there it stands beside its own.
    const beside = "tooltipBeside" in control.dataset;
    const above = box.top - tip.offsetHeight - GAP;
    const left = beside ? box.right + GAP : box.left + (box.width - tip.offsetWidth) / 2;
    tip.style.left = `${Math.max(EDGE, Math.min(left, document.documentElement.clientWidth - tip.offsetWidth - EDGE))}px`;
    tip.style.top = `${beside ? box.top + (box.height - tip.offsetHeight) / 2 : above >= EDGE ? above : box.bottom + GAP}px`;
    shown = control;
  };

  const on = <K extends keyof DocumentEventMap>(type: K, listener: (event: DocumentEventMap[K]) => void) =>
    document.addEventListener(type, listener, { capture: true, passive: type !== "click", signal: events.signal });

  on("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    if (event.target === tip) return clearTimeout(timer);
    const control = controlAt(event.target);
    if (control && control === shown) clearTimeout(timer);
    else if (control !== over) {
      if (control) later(() => show(control), shown ? 0 : SHOW_AFTER_MS);
      else if (shown) later(hide, LEAVE_MS);
      else clearTimeout(timer);
    }
    over = control;
  });
  on("pointerdown", (event) => {
    longPress = false;
    hide();
    const control = event.pointerType === "touch" ? controlAt(event.target) : null;
    if (control) later(() => { show(control); longPress = shown === control; }, SHOW_AFTER_MS);
  });
  for (const type of ["pointerup", "pointercancel"] as const) on(type, (event) => {
    if (event.pointerType !== "touch") return;
    if (shown) later(hide, STAY_AFTER_TOUCH_MS);
    else clearTimeout(timer);
  });
  // Holding a control asks what it is. It does not use it.
  on("click", (event) => {
    if (longPress && controlAt(event.target)) { event.preventDefault(); event.stopPropagation(); }
    longPress = false;
  });
  on("focusin", (event) => {
    const control = controlAt(event.target);
    if (control && (event.target as Element).matches(":focus-visible")) show(control);
  });
  on("focusout", hide);
  on("keydown", ({ key }) => { if (key === "Escape" || key === "Enter" || key === " ") hide(); });
  on("scroll", () => { if (shown) hide(); });

  return () => { events.abort(); clearTimeout(timer); tip.remove(); };
}

/**
 * The one tooltip, rendered once for the whole site. Any control with `data-tooltip`
 * gets it: after a short hover, at once on keyboard focus, and by holding it on a
 * touch screen. It can be pointed at, and Escape closes it.
 *
 * It shows a name the control already has for a screen reader. Never put
 * something in it that is said nowhere else.
 */
export function TooltipLayer() {
  useEffect(startTooltips, []);
  return null;
}
