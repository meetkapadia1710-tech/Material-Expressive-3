"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent } from "react";
import { Icon } from "@/components/icon";
import { applyPalette, applySeed, themeOptions, useThemeChoice } from "@/components/interface-controls";
import { playMotion } from "@/components/motion/motion-tokens";
import { IconButton } from "@/components/ui/icon-button";
import { closeDialog, Modal } from "@/components/ui/modal";
import { interfaceCopy } from "@/content/interface";
import { paletteLooks, PHOTO_FORM } from "@/lib/palette-looks";
import { readStoredPaletteChoice } from "@/lib/dynamic-color-state";
import type { DialogSource } from "@/lib/grow-from-source";
import type { PhotoColors } from "@/lib/photo-colors";
import { shapeChange } from "@/lib/shapes/material-shapes";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./color-window.module.css";

const { colors: copy } = interfaceCopy;
/** A color of one's own can be any: all of them in a circle. */
const wheel = `conic-gradient(${[...paletteLooks, paletteLooks[0]].map(({ inner }) => inner).join(", ")})`;
/** The page's own palette has no seed. */
const seedNow = () => {
  const choice = readStoredPaletteChoice();
  return choice.mode === "seed" ? choice.record.seed.toUpperCase() : null;
};

/**
 * The colors of the whole site, each palette as one of Material's forms. The one that is chosen grows, and its
 * colors spread from it over the page. Hero moment: that form.
 */
export default function ColorWindow({ open, source, onDismiss }: { open: boolean; source: DialogSource; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const ownInput = useRef<HTMLInputElement>(null);
  /** Where the forms were before the choice. */
  const before = useRef<DOMRect[] | null>(null);
  const [seed, setSeed] = useState(seedNow);
  /** What was chosen last. The page takes its colors a moment later, and quick keys go on from here. */
  const goal = useRef(seed);
  /** What it is doing or could not do. A toast would be behind the window. */
  const [message, setMessage] = useState("");
  const [theme, chooseTheme] = useThemeChoice();
  const id = useId();

  const marks = () => Array.from(row.current?.querySelectorAll<HTMLElement>("[data-mark]") ?? []);

  // Something else can change the colors as well: the card of a photo, another tab of this window.
  useEffect(() => {
    const onColors = () => {
      before.current = marks().map((mark) => mark.getBoundingClientRect());
      setSeed(seedNow());
    };
    window.addEventListener("portfolio:global-color-applied", onColors);
    return () => window.removeEventListener("portfolio:global-color-applied", onColors);
  }, []);

  // The field keeps what is picked in it: the page follows a moment later, and would set it back until then.
  useEffect(() => { if (goal.current === seed) ownInput.current!.value = seed ?? paletteLooks[1].outer; }, [seed]);

  // Runs after Modal has opened the dialog: a child's layout effects come first.
  useLayoutEffect(() => {
    if (!open) return;
    goal.current = seedNow();
    dialog.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]')?.focus({ preventScroll: true });
  }, [open]);

  // Every form starts where it was, as large as it was. Nothing is laid out while they move.
  useLayoutEffect(() => {
    const places = before.current;
    before.current = null;
    if (!places || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    marks().forEach((mark, index) => {
      const [from, to] = [places[index], mark.getBoundingClientRect()];
      if (!from?.width || !to.width) return;
      const [x, y, scale] = [from.left + from.width / 2 - to.left - to.width / 2, from.top + from.height / 2 - to.top - to.height / 2, from.width / to.width];
      if (Math.abs(x) + Math.abs(y) < 1 && Math.abs(scale - 1) < .01) return;
      playMotion(mark, { transform: [`translate(${x}px, ${y}px) scale(${scale})`, "none"] }, "--m3-spatial-default");
      if (scale < 1) playMotion(mark.firstElementChild!, { rotate: ["-60deg", "0deg"] }, "--m3-spatial-slow");
    });
  }, [seed]);

  async function choose(next: string | null, origin?: HTMLElement | null) {
    if (next === goal.current) return;
    goal.current = next;
    triggerFeedback("toggle");
    setMessage("");
    if (!next) return applyPalette(null, origin);
    const applied = await applySeed(next, origin).catch(() => false);
    if (applied !== false) return;
    goal.current = seed;
    setMessage(copy.fallback);
  }

  /** The photo is read here and shown on a card over the page, where the visitor can see the whole site change. */
  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const photo = event.currentTarget.files?.[0];
    if (!photo) return;
    setMessage(copy.readingPhoto);
    try {
      const [{ readPhoto }] = await Promise.all([import("@/lib/photo-colors"), import("@/components/shell/photo-colors")]);
      const detail = await readPhoto(photo);
      setMessage("");
      dialog.current?.close();
      window.dispatchEvent(new CustomEvent<PhotoColors>("portfolio:photo-colors", { detail }));
    } catch {
      setMessage(copy.unreadablePhoto);
    } finally {
      // The same photo again is a new choice.
      if (photoInput.current) photoInput.current.value = "";
    }
  }

  const picked = paletteLooks.findIndex((look) => look.seed === seed);
  const own = picked < 0;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = paletteLooks.length - 1;
    const now = Math.max(0, paletteLooks.findIndex((look) => look.seed === goal.current));
    const next = ({ ArrowRight: (now + 1) % (last + 1), ArrowDown: (now + 1) % (last + 1), ArrowLeft: (now + last) % (last + 1), ArrowUp: (now + last) % (last + 1), Home: 0, End: last } as Record<string, number | undefined>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const radio = event.currentTarget.children[next] as HTMLElement;
    radio.focus();
    void choose(paletteLooks[next].seed, radio.querySelector<HTMLElement>("[data-mark]"));
  }

  return (
    <Modal open={open} source={source} compact="fullscreen" className={styles.dialog} labelledBy={`${id}-title`} dialogRef={dialog} onClose={onDismiss}>
      <header className={styles.head}>
        <h2 id={`${id}-title`}>{copy.title}</h2>
        <p aria-live="polite" aria-atomic="true">{message || copy.effect}</p>
        <div className={styles.actions}>
          <label className={`${styles.own} m3-state`} data-picked={own || undefined}>
            <i style={{ background: own ? seed! : wheel }} aria-hidden="true" />
            <span>{copy.custom}</span>
            <input ref={ownInput} type="color" onChange={(event) => void choose(event.currentTarget.value.toUpperCase())} />
          </label>
          <IconButton icon="close" size="medium" className={styles.close} aria-label={copy.close} onClick={closeDialog} />
        </div>
      </header>

      <div className={styles.stage}>
        <div ref={row} className={styles.row} data-own={own || undefined}>
          <div className={styles.palettes} role="radiogroup" aria-labelledby={`${id}-title`} onKeyDown={onKeyDown}>
            {paletteLooks.map(({ label, seed: color, outer, inner, form, heart }, index) => (
              <button
                key={label}
                type="button"
                role="radio"
                className={styles.palette}
                aria-checked={index === picked}
                tabIndex={index === Math.max(0, picked) ? 0 : -1}
                style={{ "--outer": outer, "--inner": inner } as CSSProperties}
                onClick={(event) => void choose(color, event.currentTarget.querySelector<HTMLElement>("[data-mark]"))}
              >
                <span className={styles.mark} data-mark aria-hidden="true">
                  <span style={{ clipPath: shapeChange(form, heart)[0] }} />
                  <span style={{ clipPath: shapeChange(heart, form)[0] }} />
                  {index === picked ? <Icon name="check" /> : null}
                </span>
                <strong>{label}</strong>
              </button>
            ))}
          </div>
          <button type="button" className={`${styles.palette} ${styles.photo}`} aria-describedby={`${id}-photo`} onClick={() => photoInput.current?.click()}>
            <span className={styles.mark} data-mark aria-hidden="true"><span style={{ clipPath: shapeChange(PHOTO_FORM, "cookie9")[0] }} /><Icon name="camera" filled /></span>
            <strong>{copy.photo}</strong>
          </button>
          <input ref={photoInput} type="file" accept="image/*" hidden onChange={(event) => void choosePhoto(event)} />
        </div>
      </div>

      <p id={`${id}-photo`} className={styles.note}>{copy.photoNote}</p>
      <fieldset className={`${styles.themes} m3-connected`}>
        <legend className="sr-only">{interfaceCopy.theme}</legend>
        {themeOptions.map((option) => (
          <label key={option.value} className="m3-connected-item m3-state">
            <input className="sr-only" type="radio" name={`${id}-theme`} value={option.value} checked={theme === option.value} onChange={(event) => chooseTheme(option.value, event.currentTarget.closest("label"))} />
            <Icon name={option.icon} filled={theme === option.value} />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
    </Modal>
  );
}
