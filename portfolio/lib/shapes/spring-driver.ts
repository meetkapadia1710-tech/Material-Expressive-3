import { readMotionBezier, readMotionMilliseconds } from "@/components/motion/motion-tokens";
import { sampleSpring } from "./shape-clock";

export type SpringPresetName = "spatial" | "effects" | "micro";

export interface SpringPresetSpec {
  readonly name: SpringPresetName;
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
  readonly frequency: number;
  readonly durationVar: string;
  readonly fallbackDurationMs: number;
  readonly easingVar: string;
  readonly fallbackBezier: readonly [number, number, number, number];
}

export const SPRING_PRESETS: Record<SpringPresetName, SpringPresetSpec> = {
  spatial: {
    name: "spatial",
    stiffness: 380,
    damping: 28,
    mass: 1,
    frequency: 19,
    durationVar: "--motion-duration-standard",
    fallbackDurationMs: 240,
    easingVar: "--motion-project-spatial-easing",
    fallbackBezier: [0.38, 1.21, 0.22, 1],
  },
  effects: {
    name: "effects",
    stiffness: 460,
    damping: 36,
    mass: 1,
    frequency: 24,
    durationVar: "--motion-duration-fast",
    fallbackDurationMs: 180,
    easingVar: "--motion-project-effects-easing",
    fallbackBezier: [0.2, 0, 0, 1],
  },
  micro: {
    name: "micro",
    stiffness: 580,
    damping: 42,
    mass: 1,
    frequency: 28,
    durationVar: "--motion-duration-fast",
    fallbackDurationMs: 140,
    easingVar: "--motion-project-effects-easing",
    fallbackBezier: [0.2, 0, 0, 1],
  },
};

export interface ResolvedSpringSpec {
  readonly preset: SpringPresetName;
  readonly durationMs: number;
  readonly frequency: number;
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
  readonly bezier: readonly [number, number, number, number];
}

/**
 * Resolves live CSS motion tokens alongside shared physics parameters so
 * Framer Motion, WAAPI, and CSS fallback animations share one timing source.
 */
export function readSpringSpec(preset: SpringPresetName): ResolvedSpringSpec {
  const spec = SPRING_PRESETS[preset];
  const durationMs = readMotionMilliseconds(spec.durationVar, spec.fallbackDurationMs);
  const bezier = readMotionBezier(
    spec.easingVar,
    [...spec.fallbackBezier] as [number, number, number, number],
  );
  // Adjust spring frequency slightly when motion duration tokens change at runtime.
  const scale = spec.fallbackDurationMs / Math.max(1, durationMs);
  return {
    preset,
    durationMs,
    frequency: Math.max(8, Math.min(48, spec.frequency * scale)),
    stiffness: spec.stiffness,
    damping: spec.damping,
    mass: spec.mass,
    bezier,
  };
}

/**
 * Samples critically-damped spring progress from `from` to `to` for WAAPI keyframes.
 */
export function sampleSpringValues(
  from: number,
  to: number,
  durationMs: number,
  frequency: number,
  intervals = 16,
): number[] {
  const safeIntervals = Math.max(2, intervals);
  const values: number[] = [];
  for (let i = 0; i <= safeIntervals; i++) {
    if (i === 0) {
      values.push(from);
      continue;
    }
    if (i === safeIntervals) {
      values.push(to);
      continue;
    }
    const seconds = (i / safeIntervals) * (durationMs / 1000);
    values.push(sampleSpring(from, 0, to, seconds, frequency).value);
  }
  return values;
}

/**
 * Builds Framer Motion spring transition props aligned with the shared preset.
 */
export function getFramerSpring(preset: SpringPresetName) {
  const spec = readSpringSpec(preset);
  return {
    type: "spring" as const,
    stiffness: spec.stiffness,
    damping: spec.damping,
    mass: spec.mass,
  };
}

interface IndicatorSpringState {
  left: number;
  width: number;
  vx: number;
  vw: number;
  targetLeft: number;
  targetWidth: number;
  frequency: number;
  durationMs: number;
  animation?: Animation;
}

const indicatorTracks = new WeakMap<HTMLElement, IndicatorSpringState>();

/**
 * Animates a sliding nav/segment indicator using `sampleSpring` WAAPI keyframes
 * with velocity-continuous interruption handling and reduced-motion snapping.
 */
export function animateSlidingIndicator(
  element: HTMLElement | null,
  nextLeft: number,
  nextWidth: number,
  options?: { animate?: boolean; opacity?: number },
): void {
  if (!element || !Number.isFinite(nextLeft) || !Number.isFinite(nextWidth) || nextWidth <= 0) return;

  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const existing = indicatorTracks.get(element);
  const spec = readSpringSpec("spatial");
  const durationMs = Math.max(240, Math.round(spec.durationMs * 1.4));
  const shouldAnimate =
    Boolean(options?.animate) &&
    !reduced &&
    Boolean(existing) &&
    typeof element.animate === "function";

  const snapStyles = () => {
    element.style.transform = `translateX(${nextLeft}px)`;
    element.style.width = `${nextWidth}px`;
    if (options?.opacity !== undefined) {
      element.style.opacity = `${options.opacity}`;
    }
  };

  if (!shouldAnimate || !existing) {
    existing?.animation?.cancel();
    indicatorTracks.set(element, {
      left: nextLeft,
      width: nextWidth,
      vx: 0,
      vw: 0,
      targetLeft: nextLeft,
      targetWidth: nextWidth,
      frequency: spec.frequency,
      durationMs,
    });
    snapStyles();
    return;
  }

  if (Math.abs(existing.targetLeft - nextLeft) < 0.5 && Math.abs(existing.targetWidth - nextWidth) < 0.5) {
    return;
  }

  let currentLeft = existing.left;
  let currentWidth = existing.width;
  let vx = existing.vx;
  let vw = existing.vw;

  if (existing.animation) {
    const rawMs = typeof existing.animation.currentTime === "number" ? existing.animation.currentTime : 0;
    const elapsedSec = Math.max(0, Math.min(existing.durationMs, rawMs)) / 1000;
    const sampledLeft = sampleSpring(existing.left, existing.vx, existing.targetLeft, elapsedSec, existing.frequency);
    const sampledWidth = sampleSpring(existing.width, existing.vw, existing.targetWidth, elapsedSec, existing.frequency);
    currentLeft = sampledLeft.value;
    vx = sampledLeft.velocity;
    currentWidth = sampledWidth.value;
    vw = sampledWidth.velocity;
    existing.animation.cancel();
  }

  const intervals = 16;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= intervals; i++) {
    const offset = i / intervals;
    const t = (offset * durationMs) / 1000;
    const x = i === intervals ? nextLeft : sampleSpring(currentLeft, vx, nextLeft, t, spec.frequency).value;
    const w = i === intervals ? nextWidth : sampleSpring(currentWidth, vw, nextWidth, t, spec.frequency).value;
    frames.push({
      offset,
      transform: `translateX(${x.toFixed(2)}px)`,
      width: `${Math.max(0, w).toFixed(2)}px`,
    });
  }

  snapStyles();
  const anim = element.animate(frames, {
    duration: durationMs,
    easing: "linear",
  });
  const nextState: IndicatorSpringState = {
    left: currentLeft,
    width: currentWidth,
    vx,
    vw,
    targetLeft: nextLeft,
    targetWidth: nextWidth,
    frequency: spec.frequency,
    durationMs,
    animation: anim,
  };
  indicatorTracks.set(element, nextState);
  anim.onfinish = () => {
    if (nextState.animation === anim) {
      nextState.animation = undefined;
      nextState.left = nextLeft;
      nextState.width = nextWidth;
      nextState.vx = 0;
      nextState.vw = 0;
      snapStyles();
    }
  };
  anim.oncancel = () => {
    if (nextState.animation === anim) {
      nextState.animation = undefined;
    }
  };
}
