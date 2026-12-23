"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./about-page.module.css";

/**
 * The line beside the entries fills down to one place on the screen, and the browser does that
 * alone (`view()` in the styles). This only says which entries it has not reached yet: they
 * have `data-ahead` from the start, so nothing jumps when this runs. The springs are transitions.
 */
export function Timeline({ children }: { children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // Where the visitor comes back to, the shapes are just there.
    let first = true;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const node = target.parentElement!;
        node.toggleAttribute("data-ahead", !isIntersecting);
        node.toggleAttribute("data-still", first);
      }
      first = false;
    // Everything above the end of the line: 60% down the screen, as in the styles.
    }, { rootMargin: "100000px 0px -40% 0px" });
    list.current!.querySelectorAll("[data-ahead] > *").forEach((shape) => observer.observe(shape));
    return () => observer.disconnect();
  }, []);
  return <ol className={styles.timeline} ref={list}>{children}</ol>;
}
