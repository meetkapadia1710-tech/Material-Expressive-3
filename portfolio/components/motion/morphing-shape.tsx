"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { connectShape } from "@/lib/shapes/shape-motion";
import type { ShapeName } from "@/lib/shapes/rounded-polygons";

export type { ShapeName };

const shapes: Record<ShapeName, string> = {
  roundedSquare: "var(--shape-polygon-rounded-square)",
  circle: "var(--shape-polygon-circle)",
  scalloped: "var(--shape-polygon-scalloped)",
  // The exact curves: these two are also used large, where 32 straight lines would show.
  cookie: "var(--shape-curve-cookie)",
  blob: "var(--shape-polygon-blob)",
  clover: "var(--shape-curve-clover)",
  diamond: "var(--shape-polygon-diamond)",
};

type MorphingShapeProps = {
  children: ReactNode;
  className?: string;
  shape?: ShapeName;
  viewShape?: ShapeName;
  hoverShape?: ShapeName;
  focusShape?: ShapeName;
  pressShape?: ShapeName;
  selectedShape?: ShapeName;
  morphOnView?: boolean;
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
  morphOnView = false,
  morphed = false,
  interactive = false,
  label = "Change decorative shape",
}: MorphingShapeProps) {
  const [selected, setSelected] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    let disconnect: (() => void) | undefined;
    let frameId = 0;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    let observer: IntersectionObserver | undefined;
    let connected = false;

    const connect = () => {
      if (connected || !element.isConnected) return;
      connected = true;
      observer?.disconnect();
      const scope = element.closest<HTMLElement>(".brand, .project-card, [data-project-slug], .headerArt, .hero-building-banner") ?? element;
      disconnect = connectShape(element, scope, {
        rest: shape, view: viewShape, hover: hoverShape,
        focus: focusShape, press: pressShape, selected: selectedShape,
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
      observer?.disconnect();
      disconnect?.();
    };
  }, [shape, viewShape, hoverShape, focusShape, pressShape, selectedShape, interactive]);
  const style = {
    "--morph-rest": shapes[shape],
    "--morph-view": shapes[viewShape],
    "--morph-hover": shapes[hoverShape],
    "--morph-focus": shapes[focusShape],
    "--morph-press": shapes[pressShape],
    "--morph-selected": shapes[selectedShape],
  } as CSSProperties & Record<string, string>;
  const classes = `shape-morph${morphOnView ? " morph-on-view" : ""}${interactive ? " shape-morph-button" : ""}${className ? ` ${className}` : ""}`;

  if (interactive) {
    return <button ref={node => { elementRef.current = node; }} type="button" className={classes} style={style} aria-label={label} aria-pressed={selected} data-selected={selected || undefined} onClick={() => setSelected((current) => !current)}>{children}</button>;
  }

  return <span ref={node => { elementRef.current = node; }} className={classes} style={style} aria-hidden="true" data-morph-in-view={morphOnView || undefined} data-morphed={morphed ? "true" : undefined}>{children}</span>;
}
