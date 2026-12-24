"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useScrollFadeRef } from "@/components/ui/scroll-fade";
import { achievementsPageCopy } from "@/content/achievements";
import { formatAsOfDate } from "@/lib/coding-stats-core";
import type { CalendarDay, GitHubCalendarData } from "@/lib/github-calendar";
import { whenSeen } from "@/lib/when-seen";
import styles from "./github.module.css";

type Weeks = GitHubCalendarData["weeks"];

const copy = achievementsPageCopy.github;
const CELL = 12;
const STEP = 15.5;
const HEIGHT = 6 * STEP + CELL;
export const LEVELS = [0, 1, 2, 3, 4] as const;
const weekdays = ["", "Mon", "", "Wed", "", "Fri", ""];
/** The wave: from one week to the next, and how wide its soft edge is. */
const WAVE_STEP_MS = 14;
const WAVE_EDGE_PX = 90;
/** Days moved by the arrow keys: a week sideways, a day up or down. */
const KEY_STEPS: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -Infinity, End: Infinity };
/** The marked day stays this far from the sides, where the calendar fades out. */
const EDGE_PX = 36;
/** Half of the widest tooltip. */
const TOOLTIP_PX = 110;

const rowOf = (day: CalendarDay) => new Date(`${day.date}T00:00:00Z`).getUTCDay();
const between = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value));

/** Every day in order, with its place. */
const placesOf = (weeks: Weeks) => weeks.flatMap((week, column) => week.map((day) => ({ day, column, row: rowOf(day) })));

/** One path for each level instead of one element for each day. */
function levelPaths(places: ReturnType<typeof placesOf>) {
  const paths = LEVELS.map(() => "");
  for (const { day, column, row } of places) paths[day.level] += `M${column * STEP + 3} ${row * STEP + 1}h6q2 0 2 2v6q0 2-2 2h-6q-2 0-2-2v-6q0-2 2-2z`;
  return paths.map((path, level) => path ? <path key={level} data-level={level} d={path} /> : null);
}

/** The day under the pointer or of the arrow keys, and where its tooltip stands in the panel. */
interface Mark { index: number; x: number; y: number; shown: boolean; moves: boolean }

/**
 * Brings the weeks in one after the other, from the first one in view: a soft edge moves over
 * the whole chart. Weeks that move on their own cost frames (M3E_LOG.md).
 */
function playWave(chart: SVGSVGElement, region: Element, weeks: number) {
  const { left, width } = chart.getBoundingClientRect();
  const before = Math.max(0, region.getBoundingClientRect().left - left);
  const way = width - before + WAVE_EDGE_PX;
  const mask = {
    maskImage: `linear-gradient(to right, #000 50%, transparent calc(50% + ${WAVE_EDGE_PX}px))`,
    maskSize: "200% 100%",
    maskRepeat: "no-repeat",
  };
  chart.animate([{ ...mask, maskPosition: `${-way}px 0` }, { ...mask, maskPosition: "0px 0" }], way / width * weeks * WAVE_STEP_MS);
}

/** The days of the calendar. "far": not drawn yet. "near": drawn, but hidden until it is seen. */
export function ContributionChart({ weeks, monthLabels }: Pick<GitHubCalendarData, "weeks" | "monthLabels">) {
  const [stage, setStage] = useState<"far" | "near" | "seen">("far");
  const [mark, setMark] = useState<Mark | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const setScroller = useScrollFadeRef(scroller);
  const chart = useRef<SVGSVGElement>(null);
  /** Where the calendar was scrolled when the day was marked. */
  const markedAt = useRef(0);
  const places = useMemo(() => placesOf(weeks), [weeks]);
  const width = Math.max(0, weeks.length - 1) * STEP + CELL;

  // The newest weeks are on the right. They stay in view when the width changes, until someone scrolls.
  // The observer first reports when the calendar is laid out, which may be long after the page loads.
  useEffect(() => {
    const element = scroller.current!;
    let end = -1;
    const observer = new ResizeObserver(() => {
      if (end >= 0 && Math.abs(element.scrollLeft - end) > 1) return;
      element.scrollLeft = element.scrollWidth;
      end = element.scrollLeft;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The days are drawn shortly before they come into view. Their place is there from the start.
  useEffect(() => {
    if (stage === "seen") return;
    const region = scroller.current!;
    if (stage === "near") return whenSeen(region, () => { playWave(chart.current!, region, weeks.length); setStage("seen"); });
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) setStage(matchMedia("(prefers-reduced-motion: reduce)").matches ? "seen" : "near");
    }, { rootMargin: "450px 0px" });
    observer.observe(region);
    return () => observer.disconnect();
  }, [stage, weeks.length]);

  const hide = () => setMark((before) => before?.shown ? { ...before, shown: false } : before);
  const show = (index: number) => {
    const { column, row } = places[index];
    const box = chart.current!.getBoundingClientRect();
    const panel = chart.current!.closest("[data-heatmap]")!.getBoundingClientRect();
    const unit = box.width / width;
    markedAt.current = scroller.current!.scrollLeft;
    setMark((before) => ({
      index, shown: true, moves: before?.shown ?? false,
      x: between(TOOLTIP_PX, box.left - panel.left + (column * STEP + CELL / 2) * unit, panel.width - TOOLTIP_PX),
      y: box.top - panel.top + row * STEP * unit - 8,
    }));
  };
  /** By key the calendar scrolls along with the day. */
  const go = (index: number) => {
    const region = scroller.current!;
    const box = chart.current!.getBoundingClientRect();
    const unit = box.width / width;
    const left = box.left - region.getBoundingClientRect().left + region.scrollLeft + places[index].column * STEP * unit;
    region.scrollLeft = between(left + CELL * unit + EDGE_PX - region.clientWidth, region.scrollLeft, left - EDGE_PX);
    show(index);
  };

  const onPointer = (event: MouseEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const step = STEP * box.width / width;
    const column = Math.floor((event.clientX - box.left) / step);
    const row = Math.floor((event.clientY - box.top) / step);
    const index = places.findIndex((place) => place.column === column && place.row === row);
    if (index < 0) hide();
    else if (!mark?.shown || index !== mark.index) show(index);
  };
  // Before the region's own keys, which only scroll (scroll-fade.tsx). Past the last day a key does what it always does.
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") return hide();
    const step = KEY_STEPS[event.key];
    if (!step || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const last = places.length - 1;
    const to = Number.isFinite(step) ? (mark?.index ?? last) + step : step < 0 ? 0 : last;
    if (!places[to]) return;
    event.preventDefault();
    go(to);
  };

  const drawn = stage !== "far";
  const days = useMemo(() => drawn ? levelPaths(places) : null, [drawn, places]);
  const marked = mark && places[mark.index];

  return <>
    <div
      ref={setScroller}
      className={styles.scroller}
      data-scroll-region data-scroll-fade="true" data-hide-scrollbar="true"
      tabIndex={0} role="region" aria-label={copy.calendarRegion} aria-describedby="calendar-hint"
      onScroll={(event) => { if (Math.abs(event.currentTarget.scrollLeft - markedAt.current) > 1) hide(); }}
      onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) go(mark?.index ?? places.length - 1); }}
      onBlur={hide}
      onKeyDownCapture={onKey}
    >
      <div className={styles.chart}>
        <div className={styles.months} aria-hidden="true">{monthLabels.map(({ month, weekIndex }) => <span key={weekIndex} style={{ left: `${weekIndex * STEP / width * 100}%` }}>{month}</span>)}</div>
        <div className={styles.weekdays} aria-hidden="true">{weekdays.map((name, index) => <span key={index}>{name}</span>)}</div>
        <svg
          ref={chart} viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true" data-stage={stage}
          onMouseMove={onPointer} onClick={onPointer} onMouseLeave={hide}
        >
          {days}
          {marked ? <rect key={marked.day.date} className={styles.mark} data-level={marked.day.level} data-shown={mark.shown} data-last={marked.column === weeks.length - 1 || undefined} x={marked.column * STEP + 1} y={marked.row * STEP + 1} width="10" height="10" rx="2" /> : null}
        </svg>
      </div>
    </div>
    {marked ? (
      <p className={`m3-tooltip ${styles.tooltip}`} data-shown={mark.shown} data-moves={mark.moves || undefined} style={{ translate: `calc(${mark.x}px - 50%) calc(${mark.y}px - 100%)` }} aria-hidden="true">
        <strong>{copy.contributionCount(marked.day.count)}</strong> {formatAsOfDate(marked.day.date)}
      </p>
    ) : null}
  </>;
}
