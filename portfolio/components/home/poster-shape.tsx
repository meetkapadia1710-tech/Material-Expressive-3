"use client";

import { useEffect, useRef, useState } from "react";
import { MaterialForm } from "@/components/motion/material-form";
import { playMotion } from "@/components/motion/motion-tokens";
import { IconButton } from "@/components/ui/icon-button";
import { homeCopy } from "@/content/profile";
import { POSTER_FORMS } from "@/lib/home-forms";
import { afterIntro } from "@/lib/intro-ready";
import { shapesInTurn } from "@/lib/shapes/material-shapes";

/** The page has arrived by then. */
const START_MS = 1000;
const HOLD_MS = 6000;
/** How far it swings on, in degrees, while it becomes the next form. */
const SWING = 40;
const SPRING = "--m3-spatial-slow";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Whoever has stopped it does not want to stop it again on the way back from another page. */
let stopped = false;

/**
 * The large form on Home's first screen. It turns slowly and becomes another form every few seconds,
 * or at once when it is pressed. The name lies on the poster and once more in the form, in another
 * color: that second one turns back by as much as the form turns, so both stay in one place, and the
 * letters change their color where the form is.
 */
export function PosterShape({ name }: { name: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const goOrRest = useRef<() => void>(undefined);
  const [resting, setResting] = useState(stopped);
  const { center, emphasis, stopLabel, moveLabel } = homeCopy.illustration;

  useEffect(() => {
    const box = frame.current!;
    const form = box.querySelector<HTMLElement>("[data-form]")!;
    const words = form.firstElementChild as HTMLElement;
    let outlines: string[] = [];
    let current = 0;
    let angle = 0;
    let running: Animation[] = [];
    let timer = 0;
    let visible = false;

    const next = () => {
      if (still()) return;
      if (!outlines.length) outlines = shapesInTurn(POSTER_FORMS);
      // Halfway, it goes on from what is on the screen.
      const [now, turned] = [getComputedStyle(form).clipPath, getComputedStyle(form).rotate];
      const from = now.startsWith("polygon") ? now : outlines[current];
      const start = Number.parseFloat(turned) || 0;
      current = (current + 1) % outlines.length;
      angle += SWING;
      const last = running;
      running = [
        playMotion(form, { clipPath: [from, outlines[current]] }, SPRING, { fill: "both" }),
        playMotion(form, { rotate: [`${start}deg`, `${angle}deg`] }, SPRING, { fill: "both" }),
        playMotion(words, { rotate: [`${-start}deg`, `${-angle}deg`] }, SPRING, { fill: "both" }),
      ];
      last.forEach((animation) => animation.cancel());
    };

    const wait = () => {
      window.clearTimeout(timer);
      if ("moving" in box.dataset) timer = window.setTimeout(() => { if (!document.hidden) next(); wait(); }, HOLD_MS);
    };
    const onPress = () => { next(); wait(); };
    goOrRest.current = () => {
      box.toggleAttribute("data-moving", visible && !stopped && !still());
      wait();
    };

    // It rests while nobody can see it.
    const seen = new IntersectionObserver(([{ isIntersecting }]) => { visible = isIntersecting; goOrRest.current!(); }, { threshold: 0.1 });
    let starting = 0;
    const cancel = afterIntro(() => { starting = window.setTimeout(() => seen.observe(box), START_MS); });
    form.addEventListener("click", onPress);
    return () => {
      cancel?.();
      window.clearTimeout(starting);
      window.clearTimeout(timer);
      seen.disconnect();
      form.removeEventListener("click", onPress);
    };
  }, []);

  return (
    <>
      <div className="hero-art-frame" ref={frame}>
        <MaterialForm name={POSTER_FORMS[0]} className="poster-form" data-lean-part aria-hidden="true">
          <span className="poster-still"><span className="poster-copy" data-lean-hold data-name={name} /></span>
        </MaterialForm>
        <p className="art-message">{center}<br /><em>{emphasis}</em></p>
      </div>
      <IconButton
        className="poster-pause"
        icon={resting ? "play" : "pause"}
        aria-label={resting ? moveLabel : stopLabel}
        data-tooltip={resting ? moveLabel : stopLabel}
        onClick={() => { stopped = !resting; setResting(stopped); goOrRest.current?.(); }}
      />
    </>
  );
}
