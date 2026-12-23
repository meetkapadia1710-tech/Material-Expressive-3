"use client";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { interfaceCopy as copy } from "@/content/interface";
import { Icon, type IconName } from "./icon";
import { IconButton } from "./ui/icon-button";
import { registerViewTransition, skipActiveViewTransition } from "./motion/view-transition-coordinator";
import { applyStoredColorScheme } from "@/lib/dynamic-color-state";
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

export function runThemeReveal(update: () => void, origin?: HTMLElement | null) {
  const root = document.documentElement;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const viewTransitionDocument = document as ViewTransitionDocument;
  window.clearTimeout(colorTransitionTimer);

  if (reducedMotion) {
    delete root.dataset.colorTransitioning;
    update();
    return;
  }

  if (root.dataset.introPending === "true") {
    update();
    return;
  }

  const rect = origin?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const farthestX = Math.max(x, window.innerWidth - x);
  const farthestY = Math.max(y, window.innerHeight - y);
  const radius = Math.ceil(Math.hypot(farthestX, farthestY));
  root.style.setProperty("--theme-reveal-x", `${x}px`);
  root.style.setProperty("--theme-reveal-y", `${y}px`);
  root.style.setProperty("--theme-reveal-radius", `${radius}px`);

  if (viewTransitionDocument.startViewTransition) {
    delete root.dataset.colorTransitioning;
    skipActiveViewTransition();
    const transition = viewTransitionDocument.startViewTransition(update);
    void transition.ready?.catch(() => {});
    void transition.updateCallbackDone?.catch(() => {});
    void transition.finished?.catch(() => {});
    registerViewTransition("theme", transition);
    return;
  }

  root.dataset.colorTransitioning = "true";
  update();
  colorTransitionTimer = window.setTimeout(() => { delete root.dataset.colorTransitioning; }, 300);
}

export function setThemeChoice(value: ThemeChoice, origin?: HTMLElement | null) {
  runThemeReveal(() => applyThemeChoice(value), origin);
}

export function toggleThemeChoice() {
  const value: ThemeChoice = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setThemeChoice(value);
}
const TOAST_MS = 7000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; id: number; open: boolean } | null>(null);
  const element = useRef<HTMLDivElement>(null);
  const notify = useCallback((message: string) => setToast({ message, id: Date.now(), open: true }), []);
  const dismiss = useCallback(() => setToast((current) => current && { ...current, open: false }), []);
  useEffect(() => {
    if (!toast) return;
    if (!toast.open) return element.current ? afterExit(element.current, () => setToast(null)) : undefined;
    const timer = setTimeout(dismiss, TOAST_MS);
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    window.addEventListener("keydown", onKeyDown);
    return () => { clearTimeout(timer); window.removeEventListener("keydown", onKeyDown); };
  }, [toast, dismiss]);
  return <ToastContext.Provider value={notify}>
    {children}
    <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
      {toast ? <div ref={element} className="toast" key={toast.id} data-open={toast.open || undefined}>
        <span>{toast.message}</span>
        <IconButton icon="close" onClick={dismiss} aria-label={copy.dismiss} />
      </div> : null}
    </div>
  </ToastContext.Provider>;
}

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>("system");
  // The header and the More sheet can both be mounted, and one name would make them one radio group.
  const name = useId();
  useEffect(() => {
    setChoice(document.documentElement.dataset.preference as ThemeChoice || "system");
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      if ((document.documentElement.dataset.preference || "system") !== "system") return;
      const nextTheme = media.matches ? "dark" : "light";
      runThemeReveal(() => {
        applyStoredColorScheme(nextTheme);
        document.documentElement.dataset.theme = nextTheme;
        window.dispatchEvent(new CustomEvent("portfolio:theme-effective", { detail: nextTheme }));
      });
    };
    const onChoice = (event: Event) => setChoice((event as CustomEvent<ThemeChoice>).detail);
    media.addEventListener("change", update);
    window.addEventListener("portfolio:theme-choice", onChoice);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("portfolio:theme-choice", onChoice);
    };
  }, []);
  const options = [{ value: "light", label: copy.light, icon: "sun" }, { value: "dark", label: copy.dark, icon: "moon" }, { value: "system", label: copy.system, icon: "monitor" }] as const;
  return <fieldset className="theme-control m3-connected">
    <legend className="sr-only">{copy.theme}</legend>
    {options.map((option) => <label className="theme-option m3-connected-item m3-state" key={option.value} data-tooltip={option.label}>
      <input
        className="sr-only"
        type="radio"
        name={name}
        value={option.value}
        checked={choice === option.value}
        onChange={(event) => {
          triggerFeedback("toggle");
          setChoice(option.value);
          setThemeChoice(option.value, event.currentTarget.closest<HTMLElement>(".theme-option"));
        }}
      />
      <Icon name={option.icon} />
      <span className="sr-only">{option.label}</span>
    </label>)}
  </fieldset>;
}

export function CopyEmail({ email, className = "button button-secondary", icon }: { email: string; className?: string; icon?: IconName }) {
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
  return <span className="copy-email"><button className={className} type="button" onClick={copyAddress}>{icon ? <Icon name={copied ? "check" : icon} /> : null}{copied ? copy.copied : copy.copyEmail}</button>{fallback ? <input ref={input} readOnly value={email} aria-label={copy.copyEmail} onFocus={(event) => event.target.select()} /> : null}</span>;
}
