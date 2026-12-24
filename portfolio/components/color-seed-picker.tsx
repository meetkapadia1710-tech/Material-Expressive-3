"use client";

import { useCallback, useEffect, useId, useRef, useState, type ChangeEvent, type CSSProperties, type KeyboardEvent } from "react";
import { interfaceCopy } from "@/content/interface";
import { Icon } from "@/components/icon";
import { applyPalette, applySeed, useToast } from "@/components/interface-controls";
import { readStoredPaletteChoice } from "@/lib/dynamic-color-state";
import type { PhotoColors } from "@/lib/photo-colors";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./color-seed-picker.module.css";

const presetSeeds = interfaceCopy.colors.presets;
const defaultSeed = presetSeeds[0].seed;

/** Black or white, for a check mark on a color. */
export function onSeedColor(seed: string) {
  const channels = seed.slice(1).match(/.{2}/g)?.map((part) => Number.parseInt(part, 16) / 255) ?? [0, 0, 0];
  const [red, green, blue] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  const brightness = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return brightness > 0.179 ? "#1B1B1F" : "#FFFFFF";
}

export function ColorSeedPicker({ inline = false }: { inline?: boolean } = {}) {
  const rootRef = useRef<HTMLDetailsElement>(null);
  const swatchRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const photoInput = useRef<HTMLInputElement>(null);
  const [seed, setSeed] = useState(defaultSeed);
  const [paletteMode, setPaletteMode] = useState<"default" | "seed">("default");
  /** What it is doing, in words. */
  const [busy, setBusy] = useState("");
  const notify = useToast();
  const photoNote = useId();

  const syncSeed = useCallback(() => {
    const choice = readStoredPaletteChoice();
    setPaletteMode(choice.mode);
    setSeed(choice.mode === "seed" ? choice.record.seed.toUpperCase() : defaultSeed);
  }, []);

  useEffect(() => {
    syncSeed();
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) rootRef.current?.removeAttribute("open");
    };
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || !rootRef.current?.open) return;
      event.preventDefault();
      rootRef.current.removeAttribute("open");
      rootRef.current.querySelector("summary")?.focus({ preventScroll: true });
    };
    window.addEventListener("portfolio:global-color-applied", syncSeed);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("portfolio:global-color-applied", syncSeed);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [syncSeed]);

  const chooseSeed = useCallback(async (nextSeed: string) => {
    setBusy(interfaceCopy.colors.generating);
    const applied = await applySeed(nextSeed).catch(() => false);
    setBusy("");
    if (applied === null) return;
    if (!applied) return notify(interfaceCopy.colors.fallback);
    setSeed(nextSeed);
    setPaletteMode("seed");
    triggerFeedback("toggle");
  }, [notify]);

  const reset = useCallback(() => {
    applyPalette(null);
    setSeed(defaultSeed);
    setPaletteMode("default");
    triggerFeedback("toggle");
  }, []);

  /** The photo is read here and shown on a card over the page, where the visitor can see the whole site change. */
  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const { files } = event.currentTarget;
    const photo = files?.[0];
    if (!photo) return;
    setBusy(interfaceCopy.colors.readingPhoto);
    try {
      const { readPhoto } = await import("@/lib/photo-colors");
      window.dispatchEvent(new CustomEvent<PhotoColors>("portfolio:photo-colors", { detail: await readPhoto(photo) }));
      rootRef.current?.removeAttribute("open");
    } catch {
      notify(interfaceCopy.colors.unreadablePhoto);
    } finally {
      setBusy("");
      // The same photo again is a new choice.
      if (photoInput.current) photoInput.current.value = "";
    }
  }

  function moveSwatch(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const optionCount = presetSeeds.length + 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? optionCount - 1
      : (index + (event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1) + optionCount) % optionCount;
    swatchRefs.current[next]?.focus();
    if (next === 0) reset();
    else void chooseSeed(presetSeeds[next - 1].seed);
  }

  const checkedIndex = paletteMode === "default" ? 0 : presetSeeds.findIndex((preset) => preset.seed === seed) + 1;
  const firstRadioIndex = checkedIndex > 0 ? checkedIndex : 0;
  const triggerLabel = `${interfaceCopy.colors.label}: ${paletteMode === "default" ? interfaceCopy.colors.default : seed}`;

  return <details ref={rootRef} className={inline ? `${styles.control} ${styles.inline}` : styles.control}>
    <summary className={`m3-icon-button m3-icon-button--tonal ${styles.trigger}`} aria-label={triggerLabel} data-tooltip={triggerLabel}>
      <Icon name="palette" />
    </summary>
    <div className={styles.popover} aria-busy={Boolean(busy)}>
      <h2>{interfaceCopy.colors.title}</h2>
      <div className={styles.swatches} role="radiogroup" aria-label={interfaceCopy.colors.title}>
        <button
          ref={(element) => { swatchRefs.current[0] = element; }}
          type="button"
          role="radio"
          tabIndex={firstRadioIndex === 0 ? 0 : -1}
          className={`m3-state ${styles.swatch}`}
          aria-label={interfaceCopy.colors.default}
          aria-checked={paletteMode === "default"}
          disabled={Boolean(busy)}
          onKeyDown={(event) => moveSwatch(event, 0)}
          onClick={reset}
        ><span className={styles.defaultSwatchColors} aria-hidden="true"><i /><i />{paletteMode === "default" ? <b><Icon name="check" className="glyph-icon" /></b> : null}</span><small>{interfaceCopy.colors.default}</small></button>
        {presetSeeds.map((preset, index) => <button
          key={preset.seed}
          ref={(element) => { swatchRefs.current[index + 1] = element; }}
          type="button"
          role="radio"
          tabIndex={firstRadioIndex === index + 1 ? 0 : -1}
          className={`m3-state ${styles.swatch}`}
          style={{ "--seed-color": preset.seed, "--seed-on-color": onSeedColor(preset.seed) } as CSSProperties}
          aria-label={`${preset.label}, ${preset.seed}`}
          aria-checked={paletteMode === "seed" && seed.toUpperCase() === preset.seed}
          disabled={Boolean(busy)}
          onKeyDown={(event) => moveSwatch(event, index + 1)}
          onClick={() => void chooseSeed(preset.seed)}
        ><span aria-hidden="true">{paletteMode === "seed" && seed.toUpperCase() === preset.seed ? <Icon name="check" className="glyph-icon" /> : null}</span><small>{preset.label}</small></button>)}
      </div>
      <button type="button" className={`button button-tonal button--small m3-state ${styles.photo}`} disabled={busy === interfaceCopy.colors.readingPhoto} aria-describedby={photoNote} onClick={() => photoInput.current?.click()}><Icon name="image" />{interfaceCopy.colors.photo}</button>
      <input ref={photoInput} type="file" accept="image/*" hidden onChange={(event) => void choosePhoto(event)} />
      <p id={photoNote} className={styles.note}>{interfaceCopy.colors.photoNote}</p>
      <label className={styles.custom}>
        <span>{interfaceCopy.colors.custom}</span>
        <input type="color" value={seed} disabled={Boolean(busy)} onChange={(event) => void chooseSeed(event.currentTarget.value.toUpperCase())} />
      </label>
      <button className={`button button-tonal button--small m3-state ${styles.reset}`} type="button" onClick={reset} disabled={Boolean(busy) || paletteMode === "default"}>{interfaceCopy.colors.reset}</button>
      <p className={styles.status} aria-live="polite" aria-atomic="true">{busy}</p>
    </div>
  </details>;
}
