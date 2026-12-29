"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { achievementsPageCopy } from "@/content/achievements";
import type { CalendarDay, GitHubCalendarData } from "@/lib/github-calendar";
import { rowOf } from "@/lib/github-year";
import { whenSeen } from "@/lib/when-seen";
import styles from "./github-year.module.css";

type Weeks = GitHubCalendarData["weeks"];

const copy = achievementsPageCopy.github;
/** From one week to the next, and from one day to the next. */
const COLUMN = 20;
const ROW = 17;
/** How large the dot of a day is, by its level. */
const DOTS = [3, 8.5, 11, 14, 17] as const;
/** Between a dot and the ring around it. */
const RING_GAP = 3.5;
/** The wave: from one week to the next, and how wide its soft edge is. */
const WAVE_STEP_MS = 14;
const WAVE_EDGE_PX = 90;
/** Days moved by the arrow keys: a week sideways, a day up or down. */
const KEY_STEPS: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -Infinity, End: Infinity };
/** A finger finds the nearest day with contributions, this many weeks away at most. */
const FINGER_REACH = 1.8;
/** Half of the widest tooltip. */
const TOOLTIP_PX = 110;
/** Weeks that the name of a month needs below the days. */
const LABEL_WEEKS = 3;

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value));
const dateOf = (day: CalendarDay) => new Date(`${day.date}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

/** Every day in order, with its place: in the first or the second half of the year, which stand below each other on a phone. */
function placesOf(weeks: Weeks) {
  const first = Math.ceil(weeks.length / 2);
  return weeks.flatMap((week, index) => week.map((day) => {
    const half = index < first ? 0 : 1;
    const column = index - half * first;
    return { day, half, x: (column + 0.5) * COLUMN, y: (rowOf(day) + 0.5) * ROW };
  }));
}

/** One path for each level instead of one element for each day. A day is a line without a length: its round ends make the dot. */
function levelPaths(places: ReturnType<typeof placesOf>, half: number) {
  const paths = DOTS.map(() => "");
  for (const place of places) if (place.half === half) paths[place.day.level] += `M${place.x} ${place.y}h.01`;
  return paths.map((path, level) => path ? <path key={level} data-level={level} strokeWidth={DOTS[level]} d={path} /> : null);
}

/** The day under the pointer or of the arrow keys, and where its tooltip stands. */
interface Mark { index: number; x: number; y: number; shown: boolean; moves: boolean }

/**
 * Brings the weeks in one after the other: a soft edge moves over the whole chart.
 * Weeks that move on their own cost frames (M3E_LOG.md).
 */
function playWave(chart: HTMLElement, weeks: number) {
  const way = chart.clientWidth + WAVE_EDGE_PX;
  const mask = {
    maskImage: `linear-gradient(to right, #000 50%, transparent calc(50% + ${WAVE_EDGE_PX}px))`,
    maskSize: "200% 100%",
    maskRepeat: "no-repeat",
  };
  chart.animate([{ ...mask, maskPosition: `${-way}px 0` }, { ...mask, maskPosition: "0px 0" }], weeks * WAVE_STEP_MS);
}

/** The days of the year. "far": not drawn yet. "near": drawn, but hidden until they are seen. */
export function ContributionChart({ weeks, monthLabels }: Pick<GitHubCalendarData, "weeks" | "monthLabels">) {
  const [stage, setStage] = useState<"far" | "near" | "seen">("far");
  const [mark, setMark] = useState<Mark | null>(null);
  const chart = useRef<HTMLDivElement>(null);
  const places = useMemo(() => placesOf(weeks), [weeks]);
  const first = Math.ceil(weeks.length / 2);
  // A month that only begins or ends with a few days has no room for its name.
  const labels = monthLabels.filter(({ weekIndex }, index) => (monthLabels[index + 1]?.weekIndex ?? weeks.length) - weekIndex >= LABEL_WEEKS);
  const halves = [{ start: 0, count: first }, { start: first, count: weeks.length - first }];

  // The days are drawn shortly before they come into view. Their place is there from the start.
  useEffect(() => {
    if (stage === "seen") return;
    const element = chart.current!;
    if (stage === "near") return whenSeen(element, () => { playWave(element, weeks.length); setStage("seen"); });
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) setStage(matchMedia("(prefers-reduced-motion: reduce)").matches ? "seen" : "near");
    }, { rootMargin: "450px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [stage, weeks.length]);

  const hide = () => setMark((before) => before?.shown ? { ...before, shown: false } : before);
  const show = (index: number) => {
    const { half, x, y } = places[index];
    const region = chart.current!;
    const box = region.querySelectorAll("svg")[half].getBoundingClientRect();
    const all = region.getBoundingClientRect();
    const unit = box.width / (halves[half].count * COLUMN);
    setMark((before) => ({
      index, shown: true, moves: before?.shown ?? false,
      x: between(TOOLTIP_PX, box.left - all.left + x * unit, all.width - TOOLTIP_PX),
      y: box.top - all.top + (y - ROW / 2) * unit - 8,
    }));
  };

  const onPointer = (event: MouseEvent<SVGSVGElement>, half: number) => {
    const box = event.currentTarget.getBoundingClientRect();
    const unit = box.width / (halves[half].count * COLUMN);
    const [x, y] = [(event.clientX - box.left) / unit, (event.clientY - box.top) / unit];
    const finger = event.type === "click" && (event.nativeEvent as PointerEvent).pointerType === "touch";
    let [index, distance] = [-1, FINGER_REACH * COLUMN];
    places.forEach((place, at) => {
      if (place.half !== half) return;
      const away = Math.hypot(place.x - x, place.y - y);
      if (finger ? place.day.count > 0 && away < distance : Math.abs(place.x - x) <= COLUMN / 2 && Math.abs(place.y - y) <= ROW / 2) [index, distance] = [at, away];
    });
    if (index < 0) hide();
    else if (!mark?.shown || index !== mark.index) show(index);
  };
  // Past the last day a key does what it always does.
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") return hide();
    const step = KEY_STEPS[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const last = places.length - 1;
    const to = Number.isFinite(step) ? (mark?.index ?? last) + step : step < 0 ? 0 : last;
    if (!places[to]) return;
    event.preventDefault();
    show(to);
  };

  const drawn = stage !== "far";
  const days = useMemo(() => drawn ? [0, 1].map((half) => levelPaths(places, half)) : [], [drawn, places]);
  const marked = mark && places[mark.index];

  return (
    <div className={styles.calendar}>
      <div
        ref={chart} className={styles.days} data-stage={stage} data-heatmap
        tabIndex={0} role="region" aria-label={copy.calendarRegion}
        onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) show(mark?.index ?? places.length - 1); }}
        onBlur={hide}
        onKeyDown={onKey}
      >
        {halves.map(({ start, count }, half) => (
          <div key={start} className={styles.half} style={{ "--weeks": count, "--most": first } as CSSProperties} aria-hidden="true">
            <svg viewBox={`0 0 ${count * COLUMN} ${7 * ROW}`} onMouseMove={(event) => onPointer(event, half)} onClick={(event) => onPointer(event, half)} onMouseLeave={hide}>
              {days[half]}
              {marked?.half === half ? <circle key={marked.day.date} className={styles.mark} data-shown={mark!.shown} cx={marked.x} cy={marked.y} r={DOTS[marked.day.level] / 2 + RING_GAP} /> : null}
            </svg>
            <div className={styles.axis}>{labels.filter(({ weekIndex }) => weekIndex >= start && weekIndex < start + count).map(({ month, weekIndex }) => <span key={weekIndex} style={{ left: `${(weekIndex - start) / count * 100}%` }}>{month}</span>)}</div>
          </div>
        ))}
      </div>
      {marked ? (
        <p className={`m3-tooltip ${styles.tooltip}`} data-shown={mark!.shown} data-moves={mark!.moves || undefined} style={{ translate: `calc(${mark!.x}px - 50%) calc(${mark!.y}px - 100%)` }} aria-hidden="true">
          <strong>{copy.contributionCount(marked.day.count)}</strong> {dateOf(marked.day)}
        </p>
      ) : null}
    </div>
  );
}
