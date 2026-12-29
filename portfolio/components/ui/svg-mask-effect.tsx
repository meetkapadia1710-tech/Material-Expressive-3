"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The same words twice. A circle around the mouse uncovers the second layer (styles/home.css); touch shows the finished words. */
export function MaskContainer({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    if (!element || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const show = (visible: boolean) => layer.current?.toggleAttribute("data-shown", visible);
    const onMove = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      layer.current?.style.setProperty("--mask-x", `${Math.round(event.clientX - box.left)}px`);
      layer.current?.style.setProperty("--mask-y", `${Math.round(event.clientY - box.top)}px`);
    };
    const onEnter = (event: PointerEvent) => { onMove(event); show(true); };
    const onLeave = () => show(false);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerenter", onEnter);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerenter", onEnter);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={container} className="m3-mask-container">
      <div className="m3-mask-base">{children}</div>
      <div ref={layer} className="m3-mask-reveal-layer" aria-hidden="true">
        <div className="m3-mask-reveal-content">{children}</div>
      </div>
    </div>
  );
}

export function SVGMaskEffectDemo() {
  return (
    <MaskContainer>
      <p className="statement">
        Crafting interfaces that feel <em>natural</em>, responsive, and unmistakably <em>expressive</em>.
        Engineered with <em>Material&nbsp;3 Expressive</em> tokens, fluid springs, and dynamic seed color harmony.
      </p>
    </MaskContainer>
  );
}
