"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { getFramerSpring } from "@/lib/shapes/spring-driver";

const REVEAL_PX = 380;

/** The same words twice. A circle around the mouse uncovers the second layer; touch shows the finished words. */
export function MaskContainer({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const radius = useMotionValue(0);
  // A negative radius is invalid CSS: when the spring overshoots, the whole layer would flash.
  const visibleRadius = useTransform(radius, (value) => Math.max(0, value));
  const opacity = useMotionValue(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const maskImage = useMotionTemplate`radial-gradient(circle ${visibleRadius}px at ${x}px ${y}px, black 98%, transparent 100%)`;

  useEffect(() => {
    const element = container.current;
    if (!element || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const spatial = reduced ? { duration: 0 } : getFramerSpring("spatial");
    const effects = reduced ? { duration: 0 } : getFramerSpring("effects");
    let running: ReturnType<typeof animate>[] = [];
    const show = (visible: boolean) => {
      running.forEach((animation) => animation.stop());
      running = [animate(radius, visible ? REVEAL_PX / 2 : 0, spatial), animate(opacity, visible ? 1 : 0, effects)];
    };
    const onMove = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      x.set(Math.round(event.clientX - box.left));
      y.set(Math.round(event.clientY - box.top));
    };
    const onEnter = (event: PointerEvent) => { onMove(event); show(true); };
    const onLeave = () => show(false);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerenter", onEnter);
    element.addEventListener("pointerleave", onLeave);
    return () => {
      running.forEach((animation) => animation.stop());
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerenter", onEnter);
      element.removeEventListener("pointerleave", onLeave);
    };
  }, [x, y, radius, opacity, reduced]);

  return (
    <div ref={container} className="m3-mask-container">
      <div className="m3-mask-base">{children}</div>
      <motion.div className="m3-mask-reveal-layer" style={{ maskImage, WebkitMaskImage: maskImage, opacity }} aria-hidden="true">
        <div className="m3-mask-reveal-content">{children}</div>
      </motion.div>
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
