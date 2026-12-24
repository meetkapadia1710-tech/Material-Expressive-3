"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { onSeedColor } from "@/components/color-seed-picker";
import { Icon } from "@/components/icon";
import { applyPalette } from "@/components/interface-controls";
import { playMotion } from "@/components/motion/motion-tokens";
import { IconButton } from "@/components/ui/icon-button";
import { interfaceCopy } from "@/content/interface";
import { afterExit } from "@/lib/after-exit";
import { readStoredPaletteChoice, type DynamicColorRecord } from "@/lib/dynamic-color-state";
import type { PhotoColors } from "@/lib/photo-colors";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./photo-colors.module.css";

const { colors: copy } = interfaceCopy;

/**
 * The photo a visitor chose (color-seed-picker.tsx) and the colors in it. The card stands over the
 * page and blocks nothing, so that every color can be tried on the whole site, page after page.
 */
export function PhotoColorsCard() {
  const card = useRef<HTMLElement>(null);
  const picture = useRef<HTMLSpanElement>(null);
  const [photo, setPhoto] = useState<PhotoColors | null>(null);
  const [open, setOpen] = useState(false);
  /** The color the page has now, from here or from the picker. */
  const [seed, setSeed] = useState<string | null>(null);

  useEffect(() => {
    const onPhoto = (event: Event) => {
      setPhoto((event as CustomEvent<PhotoColors>).detail);
      setOpen(true);
    };
    const onColors = () => {
      const choice = readStoredPaletteChoice();
      setSeed(choice.mode === "seed" ? choice.record.seed.toUpperCase() : null);
    };
    window.addEventListener("portfolio:photo-colors", onPhoto);
    window.addEventListener("portfolio:global-color-applied", onColors);
    return () => {
      window.removeEventListener("portfolio:photo-colors", onPhoto);
      window.removeEventListener("portfolio:global-color-applied", onColors);
    };
  }, []);

  // Room for the card (app/globals.css). With `:has()` the browser would look through the page again at every press.
  useLayoutEffect(() => { document.documentElement.toggleAttribute("data-card-room", Boolean(photo)); }, [photo]);

  // First the card comes with the photo. Then the colors spread from the photo over the page.
  useLayoutEffect(() => {
    if (!photo) return;
    let live = true;
    const element = card.current!;
    element.focus({ preventScroll: true });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // It turns and grows. A change of its form as well would have to be drawn again in every frame.
      playMotion(picture.current!, { rotate: ["-90deg", "0deg"], scale: [.4, 1] }, "--m3-spatial-slow");
    }
    void Promise.allSettled(element.getAnimations().map((animation) => animation.finished)).then(() => {
      if (live) choose(photo.palettes[0], picture.current);
    });
    return () => { live = false; };
  }, [photo]);

  useEffect(() => open || !card.current ? undefined : afterExit(card.current, () => setPhoto(null)), [open]);

  function choose(palette: DynamicColorRecord, origin?: HTMLElement | null) {
    setSeed(palette.seed);
    triggerFeedback("toggle");
    applyPalette(palette, origin);
  }

  function close() {
    // The focus goes back to where the photo was chosen: the picker, or the button that leads to it.
    if (card.current!.contains(document.activeElement)) {
      const openers = document.querySelectorAll<HTMLElement>(".header-palette summary, nav[data-fixed-ui] [aria-haspopup]");
      // A project's page has neither on a phone.
      (Array.from(openers).find((control) => control.offsetWidth) ?? document.getElementById("main-content"))?.focus({ preventScroll: true });
    }
    setOpen(false);
  }

  if (!photo) return null;
  const { palettes } = photo;
  const current = Math.max(0, palettes.findIndex((palette) => palette.seed === seed));

  function onKeyDown(event: KeyboardEvent) {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number | undefined>)[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (current + step + palettes.length) % palettes.length;
    (event.currentTarget.children[next] as HTMLElement).focus();
    choose(palettes[next]);
  }

  return (
    <section ref={card} className={styles.card} aria-labelledby="photo-colors-title" tabIndex={-1} data-fixed-ui data-photo-colors data-open={open || undefined} onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- it exists only here, in memory */}
      <span ref={picture} className={styles.picture}><img src={photo.picture} alt="" /></span>
      <h2 id="photo-colors-title">{copy.photoTitle}</h2>
      <IconButton icon="close" className={styles.close} aria-label={copy.closePhoto} data-tooltip={copy.closePhoto} onClick={close} />
      <div className={styles.colors} role="radiogroup" aria-labelledby="photo-colors-title" onKeyDown={onKeyDown}>
        {palettes.map(({ seed: color }, index) => (
          <button key={color} type="button" role="radio" className="m3-state" aria-checked={color === seed} aria-label={color} tabIndex={index === current ? 0 : -1} style={{ "--seed-color": color, "--seed-on-color": onSeedColor(color), "--order": index } as CSSProperties} onClick={() => choose(palettes[index])}>
            <span>{color === seed ? <Icon name="check" /> : null}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
