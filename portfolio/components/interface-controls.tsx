"use client";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { interfaceCopy as copy } from "@/content/interface";
import { Icon } from "./icon";
import { IconButton } from "./ui/icon-button";
import { registerViewTransition, skipActiveViewTransition } from "./motion/view-transition-coordinator";
import { applyColorRecordToDocument, applyStoredColorScheme, clearColorRecordFromDocument, storePaletteChoice, type DynamicColorRecord } from "@/lib/dynamic-color-state";
import { afterExit } from "@/lib/after-exit";
import { copyToClipboard } from "@/lib/clipboard";
import { playTactileSound, triggerFeedback, triggerHaptic } from "@/lib/sound-engine";
const ToastContext = createContext<(message: string) => void>(() => {});
export function useToast() { return useContext(ToastContext); }
let colorTransitionTimer = 0;

export type ThemeChoice = "light" | "dark" | "system";

type ThemeTransition = {
  skipTransition: () => void;
  finished: Promise<void>;
  ready?: Promise<void>;
  updateCallbackDone?: Promise<void>;
};
type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => ThemeTransition };

function applyThemeChoice(value: ThemeChoice) {
  const root = document.documentElement;
  const nextTheme = value === "system" ? matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : value;
  applyStoredColorScheme(nextTheme);
  root.dataset.preference = value;
  root.dataset.theme = nextTheme;
  try { localStorage.setItem("portfolio-theme", value); } catch {}
  window.dispatchEvent(new CustomEvent<ThemeChoice>("portfolio:theme-choice", { detail: value }));
  window.dispatchEvent(new CustomEvent("portfolio:theme-effective", { detail: root.dataset.theme }));
}

/** Where the theme is set: the control itself, or the button that leads to it on small windows. */
function themeControl() {
  const candidates = document.querySelectorAll<HTMLElement>(".theme-control, nav[data-fixed-ui] [aria-haspopup]");
  return Array.from(candidates).find((element) => element.offsetWidth > 0) ?? null;
}

/**
 * New colors for the whole page. A theme spreads from its control. A palette blends every color
 * at the same time, unless it comes from somewhere on the page (`origin`), such as a photo.
 */
export function runColorChange(kind: "theme" | "palette", update: () => void, origin?: HTMLElement | null) {
  const root = document.documentElement;
  const viewTransitionDocument = document as ViewTransitionDocument;
  window.clearTimeout(colorTransitionTimer);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    delete root.dataset.colorTransitioning;
    update();
    return;
  }

  if (root.dataset.introPending === "true") {
    update();
    return;
  }

  if (viewTransitionDocument.startViewTransition) {
    delete root.dataset.colorTransitioning;
    const spreads = kind === "theme" || Boolean(origin);
    if (spreads) {
      const rect = (origin ?? themeControl())?.getBoundingClientRect();
      // From the nearest edge when the control has scrolled away.
      const x = rect ? Math.min(window.innerWidth, Math.max(0, rect.left + rect.width / 2)) : window.innerWidth / 2;
      const y = rect ? Math.min(window.innerHeight, Math.max(0, rect.top + rect.height / 2)) : window.innerHeight / 2;
      const radius = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));
      root.style.setProperty("--theme-reveal-from", `${x}px ${y}px`);
      root.style.setProperty("--theme-reveal-radius", `${radius}px`);
    }
    skipActiveViewTransition();
    root.dataset.colorChange = spreads ? "theme" : "palette";
    const transition = viewTransitionDocument.startViewTransition(update);
    registerViewTransition("theme", transition);
    return;
  }

  root.dataset.colorTransitioning = "true";
  update();
  colorTransitionTimer = window.setTimeout(() => { delete root.dataset.colorTransitioning; }, 300);
}

let latestPalette = 0;

/** Puts the whole page in a palette. Null is the page's own. */
export function applyPalette(palette: DynamicColorRecord | null, origin?: HTMLElement | null) {
  ++latestPalette;
  runColorChange("palette", () => {
    storePaletteChoice(palette);
    if (palette) applyColorRecordToDocument(palette, document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    else clearColorRecordFromDocument();
    window.dispatchEvent(new Event("portfolio:global-color-applied"));
  }, origin);
}

/** The palette that grows from one color. False when it would be hard to read, null when a newer choice has overtaken it. */
export async function applySeed(seed: string, origin?: HTMLElement | null) {
  const request = ++latestPalette;
  const { createDynamicColorRecord } = await import("@/lib/dynamic-colors");
  if (request !== latestPalette) return null;
  const palette = createDynamicColorRecord(seed);
  if (!palette) return false;
  applyPalette(palette, origin);
  return true;
}

export function setThemeChoice(value: ThemeChoice, origin?: HTMLElement | null) {
  runColorChange("theme", () => applyThemeChoice(value), origin);
}

export function toggleThemeChoice() {
  const value: ThemeChoice = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setThemeChoice(value);
}
const TOAST_MS = 7000;
/** One that just arrived and the one before it. */
const TOASTS_SHOWN = 2;
const TOAST_GAP_PX = 8;

interface ToastItem { id: number; message: string; open: boolean }

/** The oldest makes room, and the same message is never there twice. */
export function addToast(current: readonly ToastItem[], id: number, message: string): readonly ToastItem[] {
  const kept = new Set(current.filter((toast) => toast.open && toast.message !== message).slice(1 - TOASTS_SHOWN));
  return [...current.map((toast) => toast.open && !kept.has(toast) ? { ...toast, open: false } : toast), { id, message, open: true }];
}

function Toast({ item, onDismiss, onGone }: { item: ToastItem; onDismiss: (id: number) => void; onGone: (id: number) => void }) {
  const element = useRef<HTMLDivElement>(null);
  const { id, open } = item;
  useEffect(() => {
    if (!open) return element.current ? afterExit(element.current, () => onGone(id)) : undefined;
    const timer = setTimeout(() => onDismiss(id), TOAST_MS);
    return () => clearTimeout(timer);
  }, [id, open, onDismiss, onGone]);
  return <div ref={element} className="toast" data-open={open || undefined}>
    <span>{item.message}</span>
    <IconButton icon="close" onClick={() => onDismiss(id)} aria-label={copy.dismiss} />
  </div>;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<readonly ToastItem[]>([]);
  const region = useRef<HTMLDivElement>(null);
  const lastId = useRef(0);
  const notify = useCallback((message: string) => {
    const id = ++lastId.current;
    setToasts((current) => addToast(current, id, message));
  }, []);
  const dismiss = useCallback((id: number) => setToasts((current) => current.map((toast) => toast.id === id ? { ...toast, open: false } : toast)), []);
  const remove = useCallback((id: number) => setToasts((current) => current.filter((toast) => toast.id !== id)), []);
  const newest = toasts.findLast((toast) => toast.open)?.id;
  useEffect(() => {
    if (newest === undefined) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(newest); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [newest, dismiss]);
  // Every toast stands on the same spot. The newer ones lift the older ones.
  useLayoutEffect(() => {
    let lift = 0;
    for (const element of Array.from(region.current?.children ?? []).reverse() as HTMLElement[]) {
      if (!("open" in element.dataset)) continue;
      element.style.setProperty("--toast-lift", `${-lift}px`);
      lift += element.offsetHeight + TOAST_GAP_PX;
    }
  }, [toasts]);
  return <ToastContext.Provider value={notify}>
    {children}
    <div ref={region} className="toast-region" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => <Toast key={toast.id} item={toast} onDismiss={dismiss} onGone={remove} />)}
    </div>
  </ToastContext.Provider>;
}

export const themeOptions = [{ value: "light", label: copy.light, icon: "sun" }, { value: "dark", label: copy.dark, icon: "moon" }, { value: "system", label: copy.system, icon: "monitor" }] as const;

/** The theme that was chosen, wherever that was, and the way to choose another. It spreads from `origin`. */
export function useThemeChoice() {
  const [choice, setChoice] = useState<ThemeChoice>("system");
  useEffect(() => {
    setChoice(document.documentElement.dataset.preference as ThemeChoice || "system");
    const onChoice = (event: Event) => setChoice((event as CustomEvent<ThemeChoice>).detail);
    window.addEventListener("portfolio:theme-choice", onChoice);
    return () => window.removeEventListener("portfolio:theme-choice", onChoice);
  }, []);
  const choose = useCallback((value: ThemeChoice, origin?: HTMLElement | null) => {
    triggerFeedback("toggle");
    setChoice(value);
    setThemeChoice(value, origin);
  }, []);
  return [choice, choose] as const;
}

export function ThemeToggle() {
  const [choice, choose] = useThemeChoice();
  // The header and the More sheet can both be mounted, and one name would make them one radio group.
  const name = useId();
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      if ((document.documentElement.dataset.preference || "system") !== "system") return;
      const nextTheme = media.matches ? "dark" : "light";
      runColorChange("theme", () => {
        applyStoredColorScheme(nextTheme);
        document.documentElement.dataset.theme = nextTheme;
        window.dispatchEvent(new CustomEvent("portfolio:theme-effective", { detail: nextTheme }));
      });
    };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return <fieldset className="theme-control m3-connected m3-group">
    <legend className="sr-only">{copy.theme}</legend>
    {themeOptions.map((option) => <label className="theme-option m3-connected-item m3-state" key={option.value} data-tooltip={option.label}>
      <input
        className="sr-only"
        type="radio"
        name={name}
        value={option.value}
        checked={choice === option.value}
        onChange={(event) => choose(option.value, event.currentTarget.closest<HTMLElement>(".theme-option"))}
      />
      <Icon name={option.icon} filled={choice === option.value} />
      <span className="sr-only">{option.label}</span>
    </label>)}
  </fieldset>;
}

/** Copies the address and says so. When that is not possible, `field` holds the address, selected. */
export function useCopyEmail(email: string) {
  const notify = useContext(ToastContext);
  const [fallback, setFallback] = useState(false);
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (fallback) { input.current?.focus(); input.current?.select(); } }, [fallback]);
  async function copyAddress() {
    setCopied(true);
    playTactileSound("click");
    notify(copy.copied);
    const success = await copyToClipboard(email);
    if (!success) {
      setCopied(false);
      setFallback(true);
      notify(copy.copyFailed);
    } else {
      triggerHaptic("copy");
      setTimeout(() => setCopied(false), 2000);
    }
  }
  return { copied, copyAddress, field: fallback ? <input ref={input} className="email-field" readOnly value={email} aria-label={copy.copyEmail} onFocus={(event) => event.target.select()} /> : null };
}
