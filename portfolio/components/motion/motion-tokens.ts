export function readMotionValue(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/** The build shortens "350ms" to ".35s". */
function toMilliseconds(time: string, fallback: number) {
  const amount = Number.parseFloat(time);
  if (!Number.isFinite(amount)) return fallback;
  return time.endsWith("s") && !time.endsWith("ms") ? amount * 1000 : amount;
}

export function readMotionMilliseconds(name: string, fallback: number) {
  return toMilliseconds(readMotionValue(name, `${fallback}ms`), fallback);
}

export function readMotionBezier(name: string, fallback: [number, number, number, number]) {
  const value = readMotionValue(name, `cubic-bezier(${fallback.join(",")})`);
  const match = value.match(/^cubic-bezier\(\s*([-+\d.e]+)\s*,\s*([-+\d.e]+)\s*,\s*([-+\d.e]+)\s*,\s*([-+\d.e]+)\s*\)$/i);
  if (!match) return fallback;
  const values = match.slice(1).map(Number);
  if (values.some((item) => !Number.isFinite(item))) return fallback;
  return values as [number, number, number, number];
}

const timings = new Map<string, { duration: number; easing: string }>();

/** Plays frames on a token that is "<duration> <curve>", the same pair the stylesheets use. */
export function playMotion(element: Element, frames: PropertyIndexedKeyframes, token: string, options: KeyframeAnimationOptions = {}) {
  // These tokens never change, and each read would make the browser work out the page's styles again.
  let timing = timings.get(token);
  if (!timing) {
    const [duration, ...curve] = readMotionValue(token, "300ms ease-out").split(" ");
    timing = { duration: toMilliseconds(duration, 300), easing: curve.join(" ") };
    timings.set(token, timing);
  }
  return element.animate(frames, { ...timing, fill: "backwards", ...options });
}
