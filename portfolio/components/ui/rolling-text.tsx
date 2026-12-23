"use client";

import { useLayoutEffect, useRef } from "react";
import { playMotion } from "@/components/motion/motion-tokens";

/** How far a number moves while it rolls, in parts of its own height. */
const ROLL = 0.6;

function RollingNumber({ value }: { value: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const playing = useRef<Animation[]>([]);
  useLayoutEffect(() => {
    const element = box.current;
    const before = shown.current;
    shown.current = value;
    if (!element || before === value || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    playing.current.forEach((animation) => animation.cancel());
    element.dataset.before = before;
    const way = Number(value) > Number(before) ? 1 : -1;
    const digits = element.firstElementChild!;
    const leaving = playMotion(element, { translate: ["0 0", `0 ${-way * ROLL * 100}%`], opacity: [1, 0] }, "--m3-effects-fast", { pseudoElement: "::after" });
    leaving.onfinish = () => { delete element.dataset.before; };
    playing.current = [
      leaving,
      playMotion(digits, { translate: [`0 ${way * ROLL * 100}%`, "0 0"] }, "--m3-spatial-fast"),
      playMotion(digits, { opacity: [0, 1] }, "--m3-effects-default"),
    ];
  }, [value]);
  return <span className="m3-roll" ref={box}><span>{value}</span></span>;
}

/** One line of text. A number in it that changes rolls over: up when it grows, down when it falls. */
export function RollingText({ children }: { children: string }) {
  return children.split(/(\d+)/).map((part, index) => index % 2 ? <RollingNumber key={index} value={part} /> : part);
}
