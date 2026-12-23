import { sampleEdge } from "./shapes/navigation-indicator";

export interface Sample { y: number; time: number }

/** Speed counts over the last moments only. A finger that rests before it lifts has none. */
const RECENT_MS = 80;
const FLING_PX_S = 500;
const DISMISS_PX = 72;
/** M3 Expressive default spatial spring. */
const STIFFNESS = 380;
const STEP_MS = 16;
const LONGEST_MS = 1200;

export function releaseSpeed(samples: readonly Sample[], now: number) {
  const last = samples.at(-1);
  if (!last || now - last.time > RECENT_MS) return 0;
  // A busy phone reports the finger only every 50ms or so. Then the last two samples count.
  const first = samples.slice(0, -1).find((sample) => now - sample.time <= RECENT_MS) ?? samples.at(-2);
  return !first || last.time - first.time < 1 ? 0 : ((last.y - first.y) / (last.time - first.time)) * 1000;
}

/** Down and fast, or far enough and not on its way back up. */
export function leavesOnRelease(offset: number, speed: number) {
  return speed > FLING_PX_S ? offset > 8 : offset > DISMISS_PX && speed > -FLING_PX_S / 5;
}

/**
 * Lets a finger move a bottom sheet. The sheet follows, keeps the finger's speed
 * when it lets go, and can be caught again until it is gone. The browser plays the
 * spring after the release by itself: a script per frame dropped frames here.
 */
export class SheetDrag {
  private sheet: HTMLDialogElement;
  private onLeave: () => void;
  private offset = 0;
  private grip: number | null = null;
  private samples: Sample[] = [];
  private slide: { animation: Animation; at: (ms: number) => number } | null = null;

  constructor(sheet: HTMLDialogElement, onLeave: () => void) {
    this.sheet = sheet;
    this.onLeave = onLeave;
  }

  hold(y: number, time: number) {
    if (this.slide) {
      this.place(this.slide.at(Number(this.slide.animation.currentTime ?? 0)));
      this.stop();
    }
    this.grip = y - this.offset;
    this.samples = [{ y, time }];
    this.sheet.dataset.dragging = "";
    delete this.sheet.dataset.leaving;
  }

  move(y: number, time: number) {
    if (this.grip === null) return;
    this.samples = [...this.samples.slice(-6), { y, time }];
    this.place(Math.max(0, y - this.grip));
  }

  /** A cancelled touch counts as letting go without speed, and never closes the sheet. */
  release(time: number, cancelled = false) {
    if (this.grip === null) return;
    this.grip = null;
    const speed = cancelled ? 0 : releaseSpeed(this.samples, time);
    const leaves = !cancelled && leavesOnRelease(this.offset, speed);
    if (leaves) {
      this.onLeave();
      this.sheet.dataset.leaving = "";
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { this.finish(leaves); return; }

    const height = this.sheet.offsetHeight;
    // It aims below the edge, so it is still moving when it passes it.
    const spring = { from: this.offset, velocity: speed, to: leaves ? height * 1.25 : 0, stiffness: STIFFNESS };
    const at = (ms: number) => sampleEdge(spring, ms / 1000);
    const isOver = ({ value, velocity }: ReturnType<typeof at>) => leaves ? value >= height : Math.abs(value) < 0.5 && Math.abs(velocity) < 20;
    const frames = [this.offset];
    let duration = 0;
    while (duration < LONGEST_MS) {
      duration += STEP_MS;
      const now = at(duration);
      frames.push(now.value);
      if (isOver(now)) break;
    }
    const animation = this.sheet.animate({ translate: frames.map((value) => `0 ${value.toFixed(1)}px`) }, { duration, fill: "forwards" });
    this.slide = { animation, at: (ms) => at(ms).value };
    animation.onfinish = () => this.finish(leaves);
    // What is left when the animation is taken away. Without it the sheet would go back to
    // where the finger was and slide a second time.
    this.sheet.style.translate = leaves ? `0 ${height}px` : "0 0px";
  }

  private place(offset: number) {
    this.offset = offset;
    this.sheet.style.translate = `0 ${offset.toFixed(1)}px`;
  }

  private stop() {
    if (!this.slide) return;
    this.slide.animation.onfinish = null;
    this.slide.animation.cancel();
    this.slide = null;
  }

  private finish(leaves: boolean) {
    const { sheet } = this;
    if (leaves && sheet.open) {
      // It is already off the screen: nothing left to play.
      sheet.dataset.gone = "";
      sheet.close();
    }
    this.stop();
    this.offset = 0;
    sheet.style.removeProperty("translate");
    // Only after the browser has taken this in may the sheet have its transitions back.
    void sheet.offsetHeight;
    delete sheet.dataset.dragging;
    delete sheet.dataset.leaving;
    delete sheet.dataset.gone;
  }

  destroy() { this.stop(); }
}
