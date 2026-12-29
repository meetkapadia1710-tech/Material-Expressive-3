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

/**
 * Stiffness and damping are the official Material 3 Expressive springs
 * (damping = 2 * ratio * sqrt(stiffness), mass 1). `spatial` is for position,
 * size and shape; `effects` and `micro` are for color and opacity and are
 * critically damped, so they never overshoot. `frequency` drives the sampled
 * WAAPI curves and is our choice.
 */
export const SPRING_PRESETS: Record<SpringPresetName, SpringPresetSpec> = {
  spatial: {
    name: "spatial",
    // Expressive default spatial: ratio 0.8, stiffness 380.
    stiffness: 380,
    damping: 31.2,
    mass: 1,
    frequency: 19,
    durationVar: "--motion-duration-standard",
    fallbackDurationMs: 240,
    easingVar: "--motion-project-spatial-easing",
    fallbackBezier: [0.38, 1.21, 0.22, 1],
  },
  effects: {
    name: "effects",
    // Expressive default effects: ratio 1, stiffness 1600.
    stiffness: 1600,
    damping: 80,
    mass: 1,
    frequency: 24,
    durationVar: "--motion-duration-fast",
    fallbackDurationMs: 180,
    easingVar: "--motion-project-effects-easing",
    fallbackBezier: [0.2, 0, 0, 1],
  },
  micro: {
    name: "micro",
    // Expressive fast effects: ratio 1, stiffness 3800.
    stiffness: 3800,
    damping: 123.3,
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

const resolved = new Map<SpringPresetName, ResolvedSpringSpec>();

/**
 * Resolves CSS motion tokens alongside shared physics parameters so
 * Framer Motion, WAAPI, and CSS fallback animations share one timing source. The tokens never
 * change, and each read would make the browser work out the page's styles again: once is enough.
 */
export function readSpringSpec(preset: SpringPresetName): ResolvedSpringSpec {
  const known = resolved.get(preset);
  if (known) return known;
  const spec = SPRING_PRESETS[preset];
  const durationMs = readMotionMilliseconds(spec.durationVar, spec.fallbackDurationMs);
  const bezier = readMotionBezier(
    spec.easingVar,
    [...spec.fallbackBezier] as [number, number, number, number],
  );
  // Adjust spring frequency slightly when motion duration tokens change at runtime.
  const scale = spec.fallbackDurationMs / Math.max(1, durationMs);
  const spring = {
    preset,
    durationMs,
    frequency: Math.max(8, Math.min(48, spec.frequency * scale)),
    stiffness: spec.stiffness,
    damping: spec.damping,
    mass: spec.mass,
    bezier,
  };
  if (typeof document !== "undefined") resolved.set(preset, spring);
  return spring;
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
