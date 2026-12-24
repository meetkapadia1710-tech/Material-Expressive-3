"use client";

import { useLayoutEffect, useRef } from "react";
import { playMotion } from "@/components/motion/motion-tokens";

function RollingNumber({ value }: { value: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  /** The last roll, and how far from its place it began, in percent of a line. */
  const last = useRef<{ roll: Animation; from: number } | null>(null);
  useLayoutEffect(() => {
    const element = box.current;
    const before = shown.current;
    shown.current = value;
    if (!element || before === value || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const digits = element.firstElementChild as HTMLElement;
    // The number before is drawn one line away (kit.css), so the new one pushes it out. That may still be on its way itself.
    const way = Number(value) > Number(before) ? 1 : -1;
    const left = last.current ? last.current.from * (1 - (last.current.roll.effect?.getComputedTiming().progress ?? 1)) : 0;
    const from = Math.max(-50, Math.min(50, left)) + way * 100;
    last.current?.roll.cancel();
    digits.dataset.before = before;
    element.dataset.roll = way > 0 ? "up" : "down";
    const roll = playMotion(digits, { translate: [`0 ${from}%`, "0 0"] }, "--m3-spatial-fast");
    roll.onfinish = () => { delete element.dataset.roll; };
    last.current = { roll, from };
  }, [value]);
  return <span className="m3-roll" ref={box}><span>{value}</span></span>;
}

/** One line of text. A number in it that changes is pushed out by the new one: up when it grows, down when it falls. */
export function RollingText({ children }: { children: string }) {
  return children.split(/(\d+)/).map((part, index) => index % 2 ? <RollingNumber key={index} value={part} /> : part);
}
