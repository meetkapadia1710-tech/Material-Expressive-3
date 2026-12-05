import test from "node:test";
import assert from "node:assert/strict";
import {
  HAPTIC_PREFERENCE_EVENT,
  HAPTIC_STORAGE_KEY,
  TACTILE_FEEDBACK_MAP,
  isHapticEnabled,
  resetFeedbackRateLimitsForTests,
  setHapticEnabledPref,
  triggerHaptic,
} from "../lib/sound-engine";
import { computeScrollFadeState } from "../components/ui/scroll-fade";
import {
  SPRING_PRESETS,
  animateSlidingIndicator,
  getFramerSpring,
  sampleSpringValues,
} from "../lib/shapes/spring-driver";

function withMockBrowserEnv(fn: (controls: {
  storage: Map<string, string>;
  vibrated: unknown[];
  setReducedMotion: (v: boolean) => void;
  setVibrateSupported: (supported: boolean) => void;
}) => void | Promise<void>) {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevLocalStorage = (globalThis as Record<string, unknown>).localStorage;
  const prevNavigator = Object.getOwnPropertyDescriptor(globalThis, "navigator");

  const storage = new Map<string, string>();
  const vibrated: unknown[] = [];
  let reducedMotion = false;
  let vibrateSupported = true;
  const fakeWindow = new EventTarget() as unknown as Window & typeof globalThis;

  Object.assign(fakeWindow, {
    matchMedia: (query: string) => ({
      matches: query.includes("reduced-motion") ? reducedMotion : false,
      addEventListener() {},
      removeEventListener() {},
    }),
  });

  const fakeStorage = {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => { storage.set(k, v); },
    removeItem: (k: string) => { storage.delete(k); },
  };

  Object.defineProperty(globalThis, "window", { value: fakeWindow, configurable: true, writable: true });
  Object.defineProperty(globalThis, "localStorage", { value: fakeStorage, configurable: true, writable: true });
  Object.defineProperty(globalThis, "navigator", {
    value: {
      get vibrate() {
        return vibrateSupported ? (pattern: unknown) => { vibrated.push(pattern); return true; } : undefined;
      },
    },
    configurable: true,
    writable: true,
  });

  resetFeedbackRateLimitsForTests();
  try {
    return fn({
      storage,
      vibrated,
      setReducedMotion: (v) => { reducedMotion = v; },
      setVibrateSupported: (v) => { vibrateSupported = v; },
    });
  } finally {
    resetFeedbackRateLimitsForTests();
    if (prevWindow === undefined) delete (globalThis as Record<string, unknown>).window;
    else Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true, writable: true });
    if (prevLocalStorage === undefined) delete (globalThis as Record<string, unknown>).localStorage;
    else Object.defineProperty(globalThis, "localStorage", { value: prevLocalStorage, configurable: true, writable: true });
    if (prevNavigator) Object.defineProperty(globalThis, "navigator", prevNavigator);
  }
}

test("haptics default to off, persist in localStorage, respect reduced motion, rate-limit, and fail safely without vibrate", () => {
  assert.deepEqual(Object.keys(TACTILE_FEEDBACK_MAP).sort(), ["copy", "sheet", "tab", "toggle"]);
  for (const kind of ["tab", "toggle", "sheet"] as const) {
    const ms = TACTILE_FEEDBACK_MAP[kind].haptic;
    if (typeof ms !== "number") assert.fail(`expected single duration ms for ${kind}`);
    assert.ok(ms >= 5 && ms <= 10, `expected 5-10ms pattern for ${kind}, got ${ms}`);
  }

  withMockBrowserEnv(({ storage, vibrated, setReducedMotion, setVibrateSupported }) => {
    assert.equal(isHapticEnabled(), false);
    assert.equal(triggerHaptic("tab"), false);
    assert.equal(vibrated.length, 0);

    let eventCount = 0;
    window.addEventListener(HAPTIC_PREFERENCE_EVENT, () => { eventCount += 1; });
    setHapticEnabledPref(true);
    assert.equal(storage.get(HAPTIC_STORAGE_KEY), "true");
    assert.equal(isHapticEnabled(), true);
    assert.equal(eventCount, 1);
    assert.deepEqual(vibrated, [TACTILE_FEEDBACK_MAP.toggle.haptic]);

    // Rapid follow-up inside MIN_HAPTIC_INTERVAL is rate-limited
    assert.equal(triggerHaptic("tab"), false);
    assert.equal(vibrated.length, 1);

    resetFeedbackRateLimitsForTests();
    assert.equal(triggerHaptic("tab"), true);
    assert.deepEqual(vibrated, [TACTILE_FEEDBACK_MAP.toggle.haptic, TACTILE_FEEDBACK_MAP.tab.haptic]);

    // Rapid second haptic inside MIN_HAPTIC_INTERVAL is rate-limited
    assert.equal(triggerHaptic("toggle"), false);
    assert.equal(vibrated.length, 2);

    // Disabled under reduced motion
    resetFeedbackRateLimitsForTests();
    setReducedMotion(true);
    assert.equal(triggerHaptic("copy"), false);
    assert.equal(vibrated.length, 2);

    // Safe without console/runtime error on unsupported browsers (iOS Safari)
    setReducedMotion(false);
    setVibrateSupported(false);
    resetFeedbackRateLimitsForTests();
    assert.equal(triggerHaptic("sheet"), false);
  });
});

test("computeScrollFadeState reports dynamic fades only on edges with overflowing content", () => {
  assert.deepEqual(computeScrollFadeState(0, 300, 300), { overflow: false, fadeStart: false, fadeEnd: false });
  assert.deepEqual(computeScrollFadeState(0, 302, 300), { overflow: false, fadeStart: false, fadeEnd: false });
  assert.deepEqual(computeScrollFadeState(0, 600, 300), { overflow: true, fadeStart: false, fadeEnd: true });
  assert.deepEqual(computeScrollFadeState(120, 600, 300), { overflow: true, fadeStart: true, fadeEnd: true });
  assert.deepEqual(computeScrollFadeState(300, 600, 300), { overflow: true, fadeStart: true, fadeEnd: false });
  assert.deepEqual(computeScrollFadeState(299, 600, 300), { overflow: true, fadeStart: true, fadeEnd: false });
});

test("shared spring driver computes monotonic curves, aligns Framer spring params, and snaps indicators", () => {
  const curve = sampleSpringValues(0, 120, 240, 19, 16);
  assert.equal(curve.length, 17);
  assert.equal(curve[0], 0);
  assert.equal(curve[16], 120);
  for (let i = 1; i < curve.length; i++) {
    assert.ok(curve[i] >= curve[i - 1], `non-monotonic spring sample at ${i}`);
  }

  for (const name of ["spatial", "effects", "micro"] as const) {
    assert.ok(SPRING_PRESETS[name].stiffness > 0);
    assert.ok(SPRING_PRESETS[name].damping > 0);
    assert.ok(SPRING_PRESETS[name].frequency > 0);
  }
  const framerSpatial = getFramerSpring("spatial");
  assert.equal(framerSpatial.type, "spring");
  assert.equal(framerSpatial.stiffness, SPRING_PRESETS.spatial.stiffness);

  const mockMarker = { style: { transform: "", width: "", opacity: "" } } as unknown as HTMLElement;
  animateSlidingIndicator(mockMarker, 88, 64, { animate: false, opacity: 1 });
  assert.equal(mockMarker.style.transform, "translateX(88px)");
  assert.equal(mockMarker.style.width, "64px");
  assert.equal(mockMarker.style.opacity, "1");
});
