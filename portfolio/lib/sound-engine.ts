"use client";

let audioCtx: AudioContext | null = null;
let lastSoundTime = 0;
let lastHapticTime = 0;
const MIN_SOUND_INTERVAL = 45; // ms rate limiting
const MIN_HAPTIC_INTERVAL = 45; // ms rate limiting

export const SOUND_STORAGE_KEY = "portfolio-sound-enabled";
export const HAPTIC_STORAGE_KEY = "portfolio-haptic-enabled";
export const SOUND_PREFERENCE_EVENT = "portfolio:sound-preference";
export const HAPTIC_PREFERENCE_EVENT = "portfolio:haptic-preference";

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();

    // Auto-suspend when document is hidden to conserve resources
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && audioCtx && audioCtx.state === "running") {
        void audioCtx.suspend();
      } else if (!document.hidden && audioCtx && audioCtx.state === "suspended") {
        void audioCtx.resume();
      }
    });
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export type SoundKind = "click" | "tick" | "toggle";
export type HapticKind = "tab" | "toggle" | "sheet" | "copy";

export interface TactileEventSpec {
  sound: SoundKind;
  /** Short millisecond vibration pattern (5–10 ms pulses) for supported devices. */
  haptic: number | readonly number[];
}

/** Shared event-to-sound and event-to-haptic pattern map. */
export const TACTILE_FEEDBACK_MAP: Record<HapticKind, TactileEventSpec> = {
  tab: { sound: "tick", haptic: 6 },
  toggle: { sound: "toggle", haptic: 8 },
  sheet: { sound: "click", haptic: 5 },
  copy: { sound: "click", haptic: [6, 28, 9] },
};

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSoundEnabledPref(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
  window.dispatchEvent(new CustomEvent<boolean>(SOUND_PREFERENCE_EVENT, { detail: enabled }));
  if (enabled) playTactileSound("toggle");
}

export function isHapticEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(HAPTIC_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function triggerHaptic(kind: HapticKind): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (!isHapticEnabled()) return false;
  try {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  } catch {
    return false;
  }

  const now = performance.now();
  if (now - lastHapticTime < MIN_HAPTIC_INTERVAL) return false;
  lastHapticTime = now;

  if (typeof navigator.vibrate !== "function") return false;
  try {
    const pattern = TACTILE_FEEDBACK_MAP[kind].haptic;
    const vibratePattern: VibratePattern =
      typeof pattern === "number" ? pattern : Array.from(pattern);
    return navigator.vibrate(vibratePattern);
  } catch {
    return false;
  }
}

export function setHapticEnabledPref(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(HAPTIC_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
  window.dispatchEvent(new CustomEvent<boolean>(HAPTIC_PREFERENCE_EVENT, { detail: enabled }));
  if (enabled) triggerHaptic("toggle");
}

export function triggerFeedback(kind: HapticKind): void {
  playTactileSound(TACTILE_FEEDBACK_MAP[kind].sound);
  triggerHaptic(kind);
}

export function resetFeedbackRateLimitsForTests(): void {
  lastSoundTime = 0;
  lastHapticTime = 0;
}

export function playTactileSound(kind: SoundKind) {
  if (typeof window === "undefined") return;
  if (!isSoundEnabled()) return;

  // Rate limit triggers
  const now = performance.now();
  if (now - lastSoundTime < MIN_SOUND_INTERVAL) return;
  lastSoundTime = now;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const masterGain = ctx.createGain();
    // Keep volume low: 10% to 14% of full scale
    masterGain.gain.setValueAtTime(0.12, t);
    masterGain.connect(ctx.destination);

    if (kind === "click") {
      // Short, soft button click (~35ms) with smooth exponential decay envelope
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, t);
      osc.frequency.exponentialRampToValueAtTime(140, t + 0.035);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(1, t + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.04);
    } else if (kind === "tick") {
      // Subtle high-pitch navigation tick (~20ms)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(400, t + 0.02);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.8, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.025);
    } else if (kind === "toggle") {
      // Soft melodic two-tone frequency toggle (~65ms)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.setValueAtTime(540, t + 0.03);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(1, t + 0.004);
      gain.gain.setValueAtTime(0.7, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.07);
    }
  } catch {
    // Audio context initialization or playback failure ignored gracefully
  }
}

