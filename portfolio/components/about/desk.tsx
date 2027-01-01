"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import type { DeskScene, DeskThing } from "@/lib/desk-scene";
import { afterIntro } from "@/lib/intro-ready";
import styles from "./desk.module.css";

/** The page has arrived by then, and its forms have turned. */
const START_MS = 900;
const AGAIN_MS = 250;
/** From here on a press is a drag. */
const DRAG_PX = 6;
/** A finger that lands this close to a thing means it. */
const FINGER_PX = 18;
/** In radians for each pixel. */
const TURN = 0.008;
const TILT = 0.005;
/** A finger that stopped before it let go throws nothing. */
const THROW_MS = 60;
const QUARTER = Math.PI / 2;

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The desk is an extra. Whoever saves data or has a weak computer keeps the flat form. */
function canHaveIt() {
  const { deviceMemory = 8, connection, hardwareConcurrency = 8 } = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !connection?.saveData && deviceMemory >= 3 && hardwareConcurrency >= 4;
}

/** Another page comes in, somebody scrolls, or a dialog is open. */
const isBusy = (scrolledAt: number) => performance.now() - scrolledAt < AGAIN_MS || document.hidden || Boolean(document.documentElement.dataset.routeTransition || document.querySelector("dialog[open]"));

/**
 * A desk to look around, in place of the form on About's panel. The page opens with the flat form. When
 * nothing else happens, the desk is loaded and grows out of it. Each thing on it is a link to a part of
 * the page: a mouse or the keyboard shows its name, and so does the first tap.
 */
export function Desk({ label, turnLabel, first, places }: {
  label: string;
  turnLabel: string;
  /** Its name is shown while nothing is pointed at, so one sees that there are names. */
  first: DeskThing;
  places: readonly { thing: DeskThing; href: string; name: string }[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<DeskScene>(null);
  const press = useRef<{ x: number; y: number; time: number; speed: number; drags: boolean; finger: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [named, setNamed] = useState<DeskThing>(first);

  useEffect(() => {
    const [frame, surface] = [box.current!, canvas.current!];
    const panel = frame.closest<HTMLElement>("[data-stage]")!;
    const over = new AbortController();
    const links = new Map(Array.from(frame.querySelectorAll<HTMLElement>("[data-thing]"), (link) => [link.dataset.thing as DeskThing, link]));
    let scrolledAt = 0;
    let timer = 0;
    let sizes: ResizeObserver | undefined;
    let theme: MutationObserver | undefined;

    const end = () => {
      sizes?.disconnect();
      theme?.disconnect();
      scene.current?.dispose();
      scene.current = null;
      delete panel.dataset.solid;
    };
    const start = async () => {
      if (isBusy(scrolledAt)) { timer = window.setTimeout(start, AGAIN_MS); return; }
      const { createDesk } = await import("@/lib/desk-scene");
      if (over.signal.aborted) return;
      const made = await createDesk(surface, panel, {
        gone: over.signal, still,
        onFrame(at) {
          const { clientWidth } = frame;
          for (const [thing, link] of links) {
            const half = link.offsetWidth / 2 + 4;
            link.style.translate = `calc(${Math.min(clientWidth - half, Math.max(half, at[thing].x)).toFixed(1)}px - 50%) calc(${at[thing].y.toFixed(1)}px - 100%)`;
          }
        },
      });
      if (!made) return;
      if (over.signal.aborted) { made.dispose(); return; }
      scene.current = made;
      let first = true;
      sizes = new ResizeObserver(() => { if (first) first = false; else made.resize(); });
      sizes.observe(surface);
      theme = new MutationObserver(() => made.paint());
      theme.observe(document.documentElement, { attributeFilter: ["data-theme", "data-color-palette", "style"] });
      panel.dataset.solid = "";
      setReady(true);
      made.enter();
    };
    const begin = () => { timer = window.setTimeout(start, START_MS); };
    window.addEventListener("scroll", () => { scrolledAt = performance.now(); }, { passive: true, signal: over.signal });
    surface.addEventListener("webglcontextlost", () => { if (!over.signal.aborted) { end(); setReady(false); } }, { signal: over.signal });
    const cancel = canHaveIt() ? afterIntro(begin) : undefined;
    return () => { over.abort(); cancel?.(); window.clearTimeout(timer); end(); };
  }, []);

  const name = (thing: DeskThing | null) => { setNamed(thing ?? first); scene.current?.point(thing); };
  const thingAt = ({ clientX, clientY, pointerType }: PointerEvent) => {
    const { left, top } = canvas.current!.getBoundingClientRect();
    const at = (x: number, y: number) => scene.current?.thingAt(clientX - left + x, clientY - top + y) ?? null;
    const thing = at(0, 0);
    if (thing || pointerType === "mouse") return thing;
    // The camera is smaller than the tip of a finger.
    for (let step = 0; step < 8; step += 1) {
      const near = at(Math.cos(step * Math.PI / 4) * FINGER_PX, Math.sin(step * Math.PI / 4) * FINGER_PX);
      if (near) return near;
    }
    return null;
  };

  const onDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    press.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, speed: 0, drags: false, finger: event.pointerType === "touch" };
  };
  const onMove = (event: PointerEvent) => {
    const from = press.current;
    if (!from) {
      // A page that only scrolls past below the mouse points at nothing.
      if (event.pointerType !== "mouse" || (!event.movementX && !event.movementY)) return;
      const thing = thingAt(event);
      canvas.current!.toggleAttribute("data-meant", Boolean(thing));
      name(thing);
      return;
    }
    if (!event.isPrimary) return;
    const [x, y] = [event.clientX - from.x, event.clientY - from.y];
    if (!from.drags) {
      if (Math.hypot(x, y) < DRAG_PX) return;
      from.drags = true;
      canvas.current!.setPointerCapture(event.pointerId);
      name(null);
    }
    // A finger that moves up or down scrolls the page.
    scene.current?.drag(x * TURN, from.finger ? 0 : y * TILT);
    const seconds = Math.max(1, event.timeStamp - from.time) / 1000;
    Object.assign(from, { x: event.clientX, y: event.clientY, time: event.timeStamp, speed: x * TURN / seconds });
  };
  const onUp = (event: PointerEvent) => {
    const from = press.current;
    press.current = null;
    if (!from) return;
    if (from.drags) { scene.current?.release(event.timeStamp - from.time < THROW_MS ? Math.max(-9, Math.min(9, from.speed)) : 0); return; }
    if (event.type !== "pointerup") return;
    const thing = thingAt(event);
    // The first tap shows the name.
    if (from.finger && thing && !box.current!.querySelector(`[data-thing="${thing}"][data-tapped]`)) {
      name(thing);
      for (const link of box.current!.querySelectorAll("[data-thing]")) link.toggleAttribute("data-tapped", (link as HTMLElement).dataset.thing === thing);
      return;
    }
    if (thing) box.current!.querySelector<HTMLElement>(`[data-thing="${thing}"]`)!.click();
  };

  return (
    <div ref={box} className={styles.desk} data-ready={ready || undefined} role="group" aria-label={label}>
      <canvas
        ref={canvas} className={styles.canvas} aria-hidden="true"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        // The name comes up below the finger. The click that follows a tap would open it at once.
        onTouchEnd={(event) => { if (event.cancelable) event.preventDefault(); }}
        onPointerLeave={({ pointerType, relatedTarget }) => { if (pointerType === "mouse" && !press.current && !(relatedTarget instanceof Element && relatedTarget.closest("[data-thing]"))) name(null); }}
      />
      {places.map(({ thing, href, name: text }) => (
        <a
          key={thing} href={href} className={`${styles.name} m3-state`} data-thing={thing} data-named={thing === named || undefined}
          onFocus={() => name(thing)} onBlur={() => name(null)} onPointerLeave={({ pointerType }) => { if (pointerType === "mouse") name(null); }}
        >
          {text}<Icon name="arrow-right" />
        </a>
      ))}
      <IconButton icon="turn" className={styles.turn} aria-label={turnLabel} data-tooltip={turnLabel} onClick={() => scene.current?.turn(QUARTER)} />
    </div>
  );
}
