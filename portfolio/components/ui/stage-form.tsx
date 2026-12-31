"use client";

import { useLayoutEffect, useRef } from "react";
import { MaterialForm } from "@/components/motion/material-form";
import { arriveAs, prepareTurn, turnBack, turnInto } from "@/lib/shapes/change-form";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

/** The new page fades in first. */
const ARRIVE_DELAY_MS = 100;
/** The page has arrived by then. */
const PREPARE_AFTER_MS = 1000;
const TAP_MS = 450;

/**
 * The form of a `<Stage>`. It arrives as the form of the last page and turns into its own, and so
 * it does when the page gives it another one. A mouse
 * turns it into `change` for as long as it stays on the form, a tap for a moment.
 */
export function StageForm({ form, change }: { form: MaterialShapeName; change: MaterialShapeName }) {
  const ref = useRef<HTMLSpanElement>(null);
  const arrived = useRef(false);

  useLayoutEffect(() => {
    const element = ref.current;
    const from = arriveAs(form);
    if (element && from && from !== form) turnBack(element, form, from, "--m3-spatial-slow", arrived.current ? 0 : ARRIVE_DELAY_MS);
    arrived.current = true;
  }, [form]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    let timer = 0;
    let turned = false;
    const turn = (on: boolean) => {
      window.clearTimeout(timer);
      if (turned === on) return;
      turned = on;
      (on ? turnInto : turnBack)(element, form, change);
    };
    // The mouse has to move. A form that only scrolls past below it stays as it is.
    const onMove = ({ pointerType, movementX, movementY }: PointerEvent) => { if (pointerType === "mouse" && (movementX || movementY)) turn(true); };
    const onLeave = ({ pointerType }: PointerEvent) => { if (pointerType === "mouse") turn(false); };
    // Asked at the press: Safari says of every click that a mouse made it.
    let finger = false;
    const onPress = ({ pointerType }: PointerEvent) => { finger = pointerType !== "mouse"; };
    const onTap = () => {
      if (!finger) return;
      turn(true);
      timer = window.setTimeout(() => turn(false), TAP_MS);
    };
    const preparing = window.setTimeout(() => prepareTurn(form, change), PREPARE_AFTER_MS);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    element.addEventListener("pointerdown", onPress);
    element.addEventListener("click", onTap);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(preparing);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("pointerdown", onPress);
      element.removeEventListener("click", onTap);
    };
  }, [form, change]);

  return <MaterialForm ref={ref} className="stage-form" name={form} />;
}
