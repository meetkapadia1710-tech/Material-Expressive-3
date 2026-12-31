import { useEffect, type RefObject } from "react";
import { TOUCH_PRESS_DELAY_MS } from "@/lib/touch-press";
import { turnBack, turnInto } from "@/lib/shapes/change-form";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

/** A finger lifts before the form has turned. */
const RELEASE_MS = 200;

/**
 * Buttons and links that hold a `<MaterialForm change="…">`: the form turns into the other one
 * under the mouse, with the keyboard focus and while a finger is on it. One at a time, and one
 * listener for all of them. A tile whose link covers it has `data-turns`, and all of its forms turn.
 */
export function useTurningForms(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = root.current;
    if (!list) return;
    let turned: Element | null = null;
    let timer = 0;
    /** What a finger is on, until it either presses or scrolls away. */
    let landed: Element | null = null;
    const turn = (next: Element | null) => {
      window.clearTimeout(timer);
      if (next === turned) return;
      for (const [element, way] of [[turned, turnBack], [next, turnInto]] as const) {
        if (!element?.isConnected) continue;
        for (const form of element.querySelectorAll<HTMLElement>("[data-change]")) way(form, form.dataset.form as MaterialShapeName, form.dataset.change as MaterialShapeName);
      }
      turned = next;
    };
    const scopeOf = (target: EventTarget | null) => target instanceof Element ? target.closest("[data-turns]") ?? target.closest("a, button") : null;
    const events: { [Type in keyof HTMLElementEventMap]?: (event: HTMLElementEventMap[Type]) => void } = {
      // The mouse has to move. A form that only scrolls past below it stays as it is.
      pointermove: ({ pointerType, target, movementX, movementY }) => { if (pointerType === "mouse" && (movementX || movementY)) turn(scopeOf(target)); },
      pointerleave: ({ pointerType }) => { if (pointerType === "mouse") turn(null); },
      pointerdown: ({ pointerType, target }) => {
        if (pointerType === "mouse") return;
        window.clearTimeout(timer);
        landed = scopeOf(target);
        timer = window.setTimeout(() => turn(landed), TOUCH_PRESS_DELAY_MS);
      },
      pointerup: ({ pointerType }) => {
        if (pointerType === "mouse") return;
        // Also a tap that was quicker than the wait.
        turn(landed);
        timer = window.setTimeout(() => turn(null), RELEASE_MS);
      },
      pointercancel: () => { landed = null; turn(null); },
      focusin: ({ target }) => { if (target instanceof Element && target.matches(":focus-visible")) turn(scopeOf(target)); },
      focusout: () => turn(null),
    };
    for (const [type, listener] of Object.entries(events)) list.addEventListener(type, listener as EventListener, { passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const [type, listener] of Object.entries(events)) list.removeEventListener(type, listener as EventListener);
    };
  }, [root]);
}
