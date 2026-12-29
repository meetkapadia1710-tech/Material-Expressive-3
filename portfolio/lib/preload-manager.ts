export type PreloadOutcome = "complete" | "failed" | "timeout";
export interface PreloadTask {
  id: string;
  label: string;
  weight: number;
  run: () => Promise<unknown>;
}
export interface PreloadUpdate {
  progress: number;
  id: string;
  label: string;
  outcome: PreloadOutcome;
  elapsedMs: number;
}

/** Timeouts settle the accounting, not the underlying work; prefetches keep running. */
export function startPreloadTasks(
  tasks: readonly PreloadTask[],
  onUpdate: (update: PreloadUpdate) => void,
  timeoutMs = 1500,
): { done: Promise<void>; unsubscribe: () => void } {
  const total = tasks.reduce((sum, task) => sum + task.weight, 0);
  if (total <= 0 || tasks.some((task) => task.weight <= 0)) throw new Error("Preload weights must be positive");
  let completed = 0;
  let listening = true;
  const done = Promise.all(tasks.map((task) => new Promise<void>((resolve) => {
    const start = performance.now();
    let settled = false;
    const finish = (outcome: PreloadOutcome) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      completed += task.weight;
      if (listening) onUpdate({ id: task.id, label: task.label, outcome, progress: Math.min(100, completed / total * 100), elapsedMs: performance.now() - start });
      resolve();
    };
    const timer = setTimeout(() => finish("timeout"), timeoutMs);
    Promise.resolve().then(task.run).then(() => finish("complete"), () => finish("failed"));
  }))).then(() => {});
  return { done, unsubscribe: () => { listening = false; } };
}

export const INTRO_SESSION_KEY = "meet-portfolio-intro-seen-v4";
export const INTRO_MINIMUM_MS = 900;
/** From 1 to 100 takes at least this long. */
export const INTRO_COUNT_MS = 850;
/** The panel and the form go to the poster (styles/intro.css). */
export const INTRO_LANDING_MS = 520;
/** The longest it may take, with the landing. */
export const INTRO_DURATION_MS = 1850;
