"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { connectShape } from "@/lib/shapes/shape-motion";
import type { ShapeName } from "@/lib/shapes/rounded-polygons";

export type { ShapeName };

/** 32 straight lines each, so CSS alone can change any of them into any other. */
const polygons: Record<ShapeName, string> = {
  roundedSquare: "var(--shape-polygon-rounded-square)",
  circle: "var(--shape-polygon-circle)",
  scalloped: "var(--shape-polygon-scalloped)",
  cookie: "var(--shape-polygon-cookie)",
  blob: "var(--shape-polygon-blob)",
  clover: "var(--shape-polygon-clover)",
  diamond: "var(--shape-polygon-diamond)",
};
/** The exact curves: these two are also used large, where the straight lines would show. */
const curves: Record<ShapeName, string> = { ...polygons, cookie: "var(--shape-curve-cookie)", clover: "var(--shape-curve-clover)" };

/** How long a shape that comes back stays in its `viewShape`, and how much later the next one of a list starts. */
const VIEW_MS = 280;
const VIEW_STEP_MS = 45;
/** Without a scroll event for this long, the page is at rest. */
const REST_MS = 120;

/** Runs once, when most of the element is on the screen and the page is at rest: a morph redraws on every frame, and so does scrolling. */
function whenSeen(element: Element, run: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { stop(); run(); }, REST_MS);
  };
  const pause = () => { clearTimeout(timer); removeEventListener("scroll", wait); };
  const observer = new IntersectionObserver(([{ isIntersecting }]) => {
    pause();
    if (!isIntersecting) return;
    addEventListener("scroll", wait, { passive: true });
    wait();
  }, { threshold: 0.6 });
  const stop = () => { pause(); observer.disconnect(); };
  observer.observe(element);
  return stop;
}

type MorphingShapeProps = {
  children?: ReactNode;
  className?: string;
  shape?: ShapeName;
  viewShape?: ShapeName;
  hoverShape?: ShapeName;
  focusShape?: ShapeName;
  pressShape?: ShapeName;
  selectedShape?: ShapeName;
  /** As the page scrolls the shape turns a quarter, and its outline becomes this one. */
  scrollShape?: ShapeName;
  /** Morph into `viewShape` once, when first seen and the page is at rest. With "return" it then comes back to `shape`. */
  morphOnView?: boolean | "return";
  /** Its place in a list. Shapes that morph when first seen follow each other in this order. */
  order?: number;
  /** For small shapes in a list: they change with CSS transitions alone. */
  plain?: boolean;
  morphed?: boolean;
  interactive?: boolean;
  label?: string;
};

export function MorphingShape({
  children,
  className = "",
  shape = "roundedSquare",
  viewShape = "cookie",
  hoverShape = "circle",
  focusShape = "blob",
  pressShape = "cookie",
  selectedShape = "blob",
  scrollShape,
  morphOnView = false,
  order = 0,
  plain = false,
  morphed = false,
  interactive = false,
  label = "Change decorative shape",
}: MorphingShapeProps) {
  const [selected, setSelected] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const element = elementRef.current;
    if (!element || plain && !morphOnView) return;
    let disconnect: (() => void) | undefined;
    let frameId = 0;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;
    let stopWaiting: (() => void) | undefined;
    let viewTimer: ReturnType<typeof setTimeout> | undefined;
    let connected = false;

    const watchView = () => {
      if (!morphOnView || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      stopWaiting = whenSeen(element, () => {
        viewTimer = setTimeout(() => {
          element.dataset.morphed = "true";
          if (morphOnView === "return") viewTimer = setTimeout(() => { delete element.dataset.morphed; }, VIEW_MS);
        }, order * VIEW_STEP_MS);
      });
    };

    const connect = () => {
      if (connected || !element.isConnected) return;
      connected = true;
      observer?.disconnect();
      watchView();
      if (plain) return;
      const scope = element.closest<HTMLElement>("[data-shape-scope], .brand, .project-card, .headerArt, .hero-building-banner") ?? element;
      disconnect = connectShape(element, scope, {
        rest: shape, view: viewShape, hover: hoverShape,
        focus: focusShape, press: pressShape, selected: selectedShape,
        ...(scrollShape && { scroll: scrollShape }),
      });
    };

    const scheduleConnect = () => {
      const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
      if (finePointer || interactive) {
        frameId = requestAnimationFrame(() => {
          timerId = setTimeout(connect, 0);
        });
        return;
      }
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) connect();
          },
          { rootMargin: "200px" },
        );
        observer.observe(element);
      }
    };

    if (document.documentElement.dataset.introPending) {
      window.addEventListener("portfolio-intro-finish", scheduleConnect, { once: true });
    } else scheduleConnect();
    return () => {
      window.removeEventListener("portfolio-intro-finish", scheduleConnect);
      if (frameId) cancelAnimationFrame(frameId);
      if (timerId !== undefined) clearTimeout(timerId);
      if (viewTimer !== undefined) clearTimeout(viewTimer);
      stopWaiting?.();
      observer?.disconnect();
      disconnect?.();
    };
  }, [shape, viewShape, hoverShape, focusShape, pressShape, selectedShape, scrollShape, morphOnView, order, plain, interactive]);
  const shapes = plain ? polygons : curves;
  const style = {
    "--morph-rest": shapes[shape],
    "--morph-view": shapes[viewShape],
    "--morph-hover": shapes[hoverShape],
    "--morph-focus": shapes[focusShape],
    "--morph-press": shapes[pressShape],
    "--morph-selected": shapes[selectedShape],
  } as CSSProperties & Record<string, string>;
  const classes = `shape-morph${interactive ? " shape-morph-button" : ""}${scrollShape ? " shape-morph-scroll" : ""}${className ? ` ${className}` : ""}`;

  if (interactive) {
    return <button ref={node => { elementRef.current = node; }} type="button" className={classes} style={style} aria-label={label} aria-pressed={selected} data-selected={selected || undefined} onClick={() => setSelected((current) => !current)}>{children}</button>;
  }

  return <span ref={node => { elementRef.current = node; }} className={classes} style={style} aria-hidden="true" data-morphed={morphed ? "true" : undefined}>{children}</span>;
}
