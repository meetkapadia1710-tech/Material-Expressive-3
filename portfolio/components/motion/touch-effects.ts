import { mayScroll, TOUCH_PRESS_DELAY_MS } from "@/lib/touch-press";
import { readSpringSpec, sampleSpringValues } from "@/lib/shapes/spring-driver";

/**
 * Shared selector for interactive touch surfaces that receive Material state
 * layers, touch-point ripples, and press corner morphing.
 */
export const TOUCH_SURFACE_SELECTOR = [
  ".button",
  ".m3-icon-button",
  ".m3-chip",
  ".command-trigger",
  ".theme-option",
  ".filter-sheet-actions button",
  ".intro-loader-skip",
  ".swatch",
  // Not the rows that only show something.
  ":is(a, button).m3-list-item",
  ".footer-link",
  ".project-card",
  ".project-title-link",
  ".hero-building-banner",
  ".m3-state",
  "[role='option']",
  "[data-mobile-destination]",
  "[data-nav-item]",
  "[role='tab']",
  "button[aria-pressed]",
].join(", ");

const TOUCH_SLOP_PX = 10;
/** From this height on only the size answers: a whole card that changes its outline costs frames. */
const LARGE_SURFACE_PX = 130;
const CLICK_SUPPRESSION_MS = 480;
const MIN_PRESS_HOLD_MS = 75;

interface ActiveTouchPress {
  pointerId: number;
  surface: HTMLElement;
  startX: number;
  startY: number;
  startTime: number;
  /** Not before the press shows. */
  rect?: DOMRect;
  /** Set while the finger may still begin a scroll. Nothing on the page has changed until then. */
  begin?: () => void;
  cancelled: boolean;
  released: boolean;
  layerEl?: HTMLSpanElement;
  rippleEl?: HTMLSpanElement;
  rippleAnim?: Animation;
  frameId: number;
  beginTimer: number;
  releaseTimer: number;
  cleanupTimer: number;
}

interface SuppressedClick {
  surface: HTMLElement;
  expiresAt: number;
}

interface ShapeScaleTokens {
  small: number;
  medium: number;
  large: number;
  extraLarge: number;
}

function readShapeScaleTokens(): ShapeScaleTokens {
  const rootStyle = getComputedStyle(document.documentElement);
  const parse = (prop: string, fallback: number) => {
    const val = Number.parseFloat(rootStyle.getPropertyValue(prop));
    return Number.isFinite(val) && val > 0 ? val : fallback;
  };
  return {
    small: parse("--shape-small", 8),
    medium: parse("--shape-medium", 12),
    large: parse("--shape-large", 16),
    extraLarge: parse("--shape-extra-large", 28),
  };
}

function resolveTouchSurface(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  let surface = target.closest<HTMLElement>(TOUCH_SURFACE_SELECTOR);
  if (!surface) return null;

  if (surface.matches(":disabled, [aria-disabled='true']")) return null;
  if (surface.tagName === "DIALOG") return null;

  // .project-title-link::after covers the whole .project-card as a stretched link.
  if (surface.classList.contains("project-title-link")) {
    const card = surface.closest<HTMLElement>(".project-card");
    if (card) surface = card;
  }
  return surface;
}

function computeCornerMorphVars(
  surface: HTMLElement,
  rect: DOMRect,
  style: CSSStyleDeclaration,
  tokens: ShapeScaleTokens,
) {
  const parsedRadius = Number.parseFloat(style.borderTopLeftRadius) || 0;
  const maxHalf = Math.max(1, Math.min(rect.width, rect.height) / 2);
  const effectiveRadius = Math.min(parsedRadius, maxHalf);
  const area = rect.width * rect.height;
  const pressScale = area > 26000 || rect.height >= LARGE_SURFACE_PX ? "0.986" : "0.97";

  const hasVisibleBorder =
    (Number.parseFloat(style.borderTopWidth) || 0) > 0.5 &&
    style.borderTopStyle !== "none" &&
    style.borderTopColor !== "transparent" &&
    style.borderTopColor !== "rgba(0, 0, 0, 0)";

  // Keep rest radius aligned to the shared shape scale so clip-path only runs during press.
  let restCss = `${Math.round(effectiveRadius)}px`;
  let pressCss = restCss;
  const ownPressCorner = style.getPropertyValue("--press-corner").trim();

  if (ownPressCorner) {
    // Kit parts with an official pressed corner.
    pressCss = ownPressCorner;
  } else if (effectiveRadius >= maxHalf - 1) {
    restCss = "var(--shape-full)";
    if (!hasVisibleBorder && rect.width > rect.height + 10 && rect.height <= 64) {
      // Pill buttons and chips relax corners along the shared shape scale on press.
      pressCss = rect.height >= 44 ? "var(--shape-medium)" : "var(--shape-large)";
    } else if (hasVisibleBorder && rect.width > rect.height + 10 && rect.height <= 64) {
      pressCss = "var(--shape-large)";
    } else {
      // True circles keep full pill clipping cleanly without flattening.
      pressCss = "var(--shape-full)";
    }
  } else if (!hasVisibleBorder) {
    if (effectiveRadius <= tokens.small + 2) {
      restCss = "var(--shape-small)";
      pressCss = "var(--shape-large)";
    } else if (effectiveRadius <= tokens.medium + 2) {
      restCss = "var(--shape-medium)";
      pressCss = "var(--shape-extra-large)";
    } else if (effectiveRadius <= tokens.large + 4) {
      restCss = "var(--shape-large)";
      pressCss = "var(--shape-extra-large)";
    } else {
      restCss = "var(--shape-extra-large)";
      pressCss = "calc(var(--shape-extra-large) + 6px)";
    }
  } else {
    // Bordered surfaces step cleanly along the shared scale without slicing corner strokes.
    if (effectiveRadius <= tokens.medium + 2) {
      restCss = "var(--shape-medium)";
      pressCss = "calc(var(--shape-medium) + 4px)";
    } else if (effectiveRadius <= tokens.large + 4) {
      restCss = "var(--shape-large)";
      pressCss = "calc(var(--shape-large) + 4px)";
    } else {
      restCss = "var(--shape-extra-large)";
      pressCss = "calc(var(--shape-extra-large) + 4px)";
    }
  }

  surface.style.setProperty("--touch-rest-radius", restCss);
  surface.style.setProperty("--touch-press-radius", pressCss);
  surface.style.setProperty("--touch-press-scale", pressScale);
}

/**
 * Mounts one delegated touch interaction handler providing Material state layers,
 * origin ripples (effects spring), corner morphing (spatial spring), and scroll-cancel protection.
 */
export function mountTouchEffects(): () => void {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const activeBySurface = new Map<HTMLElement, ActiveTouchPress>();
  const activeByPointer = new Map<number, ActiveTouchPress>();
  let suppressedClick: SuppressedClick | null = null;
  let cachedTokens: ShapeScaleTokens | null = null;

  document.documentElement.dataset.touchRippleReady = "true";

  const clearSurfaceAttrs = (surface: HTMLElement) => {
    delete surface.dataset.touchPressed;
    delete surface.dataset.touchMorph;
    delete surface.dataset.touchPositioned;
    delete surface.dataset.touchRippleActive;
    surface.style.removeProperty("--touch-rest-radius");
    surface.style.removeProperty("--touch-press-radius");
    surface.style.removeProperty("--touch-press-scale");
  };

  const removeRippleNode = (press: ActiveTouchPress) => {
    try {
      press.rippleAnim?.cancel();
    } catch {
      /* Ignore already finished WAAPI animations. */
    }
    press.rippleEl?.remove();
    if (press.layerEl && press.layerEl.childElementCount === 0) {
      press.layerEl.remove();
    }
    press.rippleEl = undefined;
    press.rippleAnim = undefined;
  };

  const disposePress = (press: ActiveTouchPress, immediate: boolean) => {
    window.clearTimeout(press.beginTimer);
    press.begin = undefined;
    if (press.frameId) {
      cancelAnimationFrame(press.frameId);
      press.frameId = 0;
    }
    if (press.releaseTimer) {
      clearTimeout(press.releaseTimer);
      press.releaseTimer = 0;
    }
    if (press.cleanupTimer) {
      clearTimeout(press.cleanupTimer);
      press.cleanupTimer = 0;
    }

    if (activeByPointer.get(press.pointerId) === press) {
      activeByPointer.delete(press.pointerId);
    }

    if (immediate) {
      removeRippleNode(press);
      if (activeBySurface.get(press.surface) === press) {
        activeBySurface.delete(press.surface);
        clearSurfaceAttrs(press.surface);
      }
      return;
    }

    const fadeMs = Math.max(90, Math.round(readSpringSpec("effects").durationMs * 0.65));
    const ripple = press.rippleEl;
    if (ripple && typeof ripple.animate === "function") {
      try {
        const computedOpacity = Number.parseFloat(getComputedStyle(ripple).opacity) || 0.16;
        const fade = ripple.animate(
          [{ opacity: computedOpacity }, { opacity: 0 }],
          { duration: fadeMs, easing: "ease-out", fill: "forwards" },
        );
        fade.onfinish = () => {
          removeRippleNode(press);
        };
        fade.oncancel = () => {
          removeRippleNode(press);
        };
      } catch {
        removeRippleNode(press);
      }
    } else {
      removeRippleNode(press);
    }

    const spatialMs = readSpringSpec("spatial").durationMs;
    press.cleanupTimer = window.setTimeout(() => {
      press.cleanupTimer = 0;
      removeRippleNode(press);
      if (activeBySurface.get(press.surface) === press) {
        activeBySurface.delete(press.surface);
        clearSurfaceAttrs(press.surface);
      }
    }, Math.max(fadeMs, spatialMs) + 40);
  };

  const cancelPress = (press: ActiveTouchPress, suppressClick: boolean) => {
    if (press.cancelled) return;
    press.cancelled = true;

    if (suppressClick) {
      suppressedClick = {
        surface: press.surface,
        expiresAt: performance.now() + CLICK_SUPPRESSION_MS,
      };
    }

    // It never showed: a scroll has begun.
    if (press.begin) {
      window.clearTimeout(press.beginTimer);
      press.begin = undefined;
      activeByPointer.delete(press.pointerId);
      if (activeBySurface.get(press.surface) === press) activeBySurface.delete(press.surface);
      return;
    }
    delete press.surface.dataset.touchPressed;

    // Quickly dissolve any partial ripple so cancelled scrolls stay crisp.
    const ripple = press.rippleEl;
    if (ripple && typeof ripple.animate === "function") {
      try {
        press.rippleAnim?.pause();
        const fade = ripple.animate(
          [{ opacity: Number.parseFloat(getComputedStyle(ripple).opacity) || 0.16 }, { opacity: 0 }],
          { duration: 80, easing: "ease-out", fill: "forwards" },
        );
        fade.onfinish = () => disposePress(press, true);
        fade.oncancel = () => disposePress(press, true);
      } catch {
        disposePress(press, true);
      }
    } else {
      disposePress(press, true);
    }
  };

  const cancelAllActive = (suppressClick: boolean) => {
    for (const press of Array.from(activeByPointer.values())) {
      cancelPress(press, suppressClick);
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.pointerType !== "touch") return;
    suppressedClick = null;

    const control = resolveTouchSurface(event.target);
    // What is no control only lets its shape answer: no ripple, nothing that looks clickable.
    const surface = control ?? (event.target instanceof Element ? event.target.closest<HTMLElement>('[data-shape-scope="true"]') : null);
    if (!surface) return;

    // Enforce at most one active ripple per surface.
    const existing = activeBySurface.get(surface);
    if (existing) {
      disposePress(existing, true);
    }

    const press: ActiveTouchPress = {
      pointerId: event.pointerId,
      surface,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      cancelled: false,
      released: false,
      frameId: 0,
      beginTimer: 0,
      releaseTimer: 0,
      cleanupTimer: 0,
    };

    activeBySurface.set(surface, press);
    activeByPointer.set(event.pointerId, press);
    press.begin = () => {
      window.clearTimeout(press.beginTimer);
      press.begin = undefined;
      press.startTime = performance.now();
      showPress(press, Boolean(control));
    };
    if (mayScroll(surface)) press.beginTimer = window.setTimeout(() => press.begin?.(), TOUCH_PRESS_DELAY_MS);
    else press.begin();
  };

  const showPress = (press: ActiveTouchPress, isControl: boolean) => {
    const { surface } = press;
    surface.querySelectorAll(":scope > [data-touch-layer] .touch-ripple").forEach((node) => node.remove());
    const rect = surface.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    press.rect = rect;

    if (!isControl || reducedMotion.matches) {
      // Reduced motion: static state layer only, zero ripple or corner morph.
      surface.dataset.touchPressed = "true";
      return;
    }

    const style = getComputedStyle(surface);
    if (style.position === "static") {
      surface.dataset.touchPositioned = "true";
    }
    cachedTokens ??= readShapeScaleTokens();
    computeCornerMorphVars(surface, rect, style, cachedTokens);

    surface.dataset.touchMorph = rect.height >= LARGE_SURFACE_PX ? "size" : "true";
    surface.dataset.touchRippleActive = "true";

    let layer = surface.querySelector<HTMLSpanElement>(":scope > [data-touch-layer]");
    if (!layer) {
      layer = document.createElement("span");
      layer.className = "touch-state-layer";
      layer.dataset.touchLayer = "true";
      layer.setAttribute("aria-hidden", "true");
      surface.appendChild(layer);
    }

    const originX = Math.max(0, Math.min(rect.width, press.startX - rect.left));
    const originY = Math.max(0, Math.min(rect.height, press.startY - rect.top));
    const maxRadius = Math.ceil(
      Math.hypot(Math.max(originX, rect.width - originX), Math.max(originY, rect.height - originY)),
    );
    const diameter = Math.max(32, maxRadius * 2);

    const ripple = document.createElement("span");
    ripple.className = "touch-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${originX}px`;
    ripple.style.top = `${originY}px`;
    layer.appendChild(ripple);

    press.layerEl = layer;
    press.rippleEl = ripple;

    const effects = readSpringSpec("effects");
    const durationMs = Math.max(180, Math.round(effects.durationMs * 1.45));
    const scales = sampleSpringValues(0.16, 1, durationMs, effects.frequency, 14);
    const opacities = sampleSpringValues(0.24, 0.14, durationMs, effects.frequency, 14);

    if (typeof ripple.animate === "function") {
      try {
        press.rippleAnim = ripple.animate(
          scales.map((s, idx) => ({
            transform: `translate(-50%, -50%) scale(${s.toFixed(4)})`,
            opacity: opacities[idx].toFixed(3),
          })),
          { duration: durationMs, easing: "linear", fill: "forwards" },
        );
      } catch {
        ripple.style.transform = "translate(-50%, -50%) scale(1)";
        ripple.style.opacity = "0.14";
      }
    }

    // Apply pressed corner morph & scale in the next frame.
    press.frameId = requestAnimationFrame(() => {
      press.frameId = 0;
      if (!press.cancelled && !press.released) {
        surface.dataset.touchPressed = "true";
      }
    });
  };

  const onPointerMove = (event: PointerEvent) => {
    const press = activeByPointer.get(event.pointerId);
    if (!press || press.cancelled || press.released) return;

    const distance = Math.hypot(event.clientX - press.startX, event.clientY - press.startY);
    if (distance > TOUCH_SLOP_PX) {
      cancelPress(press, true);
      return;
    }

    if (!press.rect) return;
    const { left, right, top, bottom } = press.rect;
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      cancelPress(press, true);
    }
  };

  const onPointerUp = (event: PointerEvent) => {
    const press = activeByPointer.get(event.pointerId);
    if (!press) return;
    activeByPointer.delete(event.pointerId);

    if (press.cancelled) return;
    // Quicker than the wait: a tap.
    press.begin?.();
    press.released = true;

    const elapsed = performance.now() - press.startTime;
    const release = () => {
      delete press.surface.dataset.touchPressed;
      disposePress(press, reducedMotion.matches);
    };

    if (!reducedMotion.matches && elapsed < MIN_PRESS_HOLD_MS) {
      press.surface.dataset.touchPressed = "true";
      press.releaseTimer = window.setTimeout(release, MIN_PRESS_HOLD_MS - elapsed);
    } else {
      release();
    }
  };

  const onPointerCancel = (event: PointerEvent) => {
    const press = activeByPointer.get(event.pointerId);
    if (!press) return;
    cancelPress(press, true);
  };

  const onScrollCapture = () => {
    if (activeByPointer.size > 0) {
      cancelAllActive(true);
    }
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!suppressedClick) return;
    const activeSuppression = suppressedClick;
    if (performance.now() > activeSuppression.expiresAt) {
      suppressedClick = null;
      return;
    }
    // Never block keyboard-activated clicks (detail === 0).
    if (event.detail === 0) return;
    const target = event.target instanceof Element ? event.target : null;
    if (
      target &&
      (target === activeSuppression.surface ||
        activeSuppression.surface.contains(target) ||
        target.contains(activeSuppression.surface))
    ) {
      suppressedClick = null;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    }
  };

  const onKeyDown = () => {
    suppressedClick = null;
  };

  window.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
  window.addEventListener("pointermove", onPointerMove, { capture: true, passive: true });
  window.addEventListener("pointerup", onPointerUp, { capture: true, passive: true });
  window.addEventListener("pointercancel", onPointerCancel, { capture: true, passive: true });
  window.addEventListener("scroll", onScrollCapture, { capture: true, passive: true });
  window.addEventListener("click", onClickCapture, { capture: true });
  window.addEventListener("keydown", onKeyDown, { capture: true, passive: true });

  return () => {
    window.removeEventListener("pointerdown", onPointerDown, { capture: true });
    window.removeEventListener("pointermove", onPointerMove, { capture: true });
    window.removeEventListener("pointerup", onPointerUp, { capture: true });
    window.removeEventListener("pointercancel", onPointerCancel, { capture: true });
    window.removeEventListener("scroll", onScrollCapture, { capture: true });
    window.removeEventListener("click", onClickCapture, { capture: true });
    window.removeEventListener("keydown", onKeyDown, { capture: true });
    for (const press of Array.from(activeBySurface.values())) {
      disposePress(press, true);
    }
    activeBySurface.clear();
    activeByPointer.clear();
    delete document.documentElement.dataset.touchRippleReady;
  };
}
