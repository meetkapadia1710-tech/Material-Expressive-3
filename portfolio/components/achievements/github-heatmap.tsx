"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useScrollFadeRef } from "@/components/ui/scroll-fade";
import { achievementsPageCopy } from "@/content/achievements";
import { formatAsOfDate } from "@/lib/coding-stats-core";
import type { CalendarDay, GitHubCalendarData, GitHubCalendarWithMeta } from "@/lib/github-calendar";
import styles from "./github.module.css";
import { SyncLabel } from "./sync-label";

type Calendar = GitHubCalendarData | GitHubCalendarWithMeta;

const copy = achievementsPageCopy.github;
const CELL = 12;
const STEP = 15.5;
const HEIGHT = 6 * STEP + CELL;
const LEVELS = [0, 1, 2, 3, 4] as const;
const weekdays = ["", "Mon", "", "Wed", "", "Fri", ""];
const rowOf = (day: CalendarDay) => new Date(`${day.date}T00:00:00Z`).getUTCDay();

/** One path for each level instead of one element for each day. */
function levelPaths(weeks: Calendar["weeks"]) {
  const paths = LEVELS.map(() => "");
  weeks.forEach((week, column) => week.forEach((day) => {
    paths[day.level] += `M${column * STEP + 3} ${rowOf(day) * STEP + 1}h6q2 0 2 2v6q0 2-2 2h-6q-2 0-2-2v-6q0-2 2-2z`;
  }));
  return paths;
}

/** The calendar in words: contributions for each month. */
function months(weeks: Calendar["weeks"]) {
  const totals = new Map<string, number>();
  for (const day of weeks.flat()) totals.set(day.date.slice(0, 7), (totals.get(day.date.slice(0, 7)) ?? 0) + day.count);
  return [...totals].map(([month, count]) => ({ month, name: new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }), count }));
}

export function GitHubHeatmap({ initialData }: { initialData: Calendar | null }) {
  const [data, setData] = useState(initialData);
  const [near, setNear] = useState(false);
  const [day, setDay] = useState<{ date: string; count: number; x: number; y: number } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const setScroller = useScrollFadeRef(scroller);

  useEffect(() => {
    if (initialData) return;
    const controller = new AbortController();
    void fetch("/api/github-calendar", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((live) => { if (live?.weeks?.length) setData(live); })
      .catch(() => { /* It keeps saying that the data is not available. */ });
    return () => controller.abort();
  }, [initialData]);

  // The newest weeks are on the right. They stay in view when the width changes, until someone scrolls.
  // The observer first reports when the calendar is laid out, which may be long after the page loads.
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    let end = -1;
    const showNewest = () => {
      if (end >= 0 && Math.abs(element.scrollLeft - end) > 1) return;
      element.scrollLeft = element.scrollWidth;
      end = element.scrollLeft;
    };
    const observer = new ResizeObserver(showNewest);
    observer.observe(element);
    return () => observer.disconnect();
  }, [data]);

  // The days are drawn shortly before they come into view. Their place is there from the start.
  useEffect(() => {
    if (!scroller.current || near) return;
    const observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) setNear(true); }, { rootMargin: "450px 0px" });
    observer.observe(scroller.current);
    return () => observer.disconnect();
  }, [data, near]);

  if (!data) return <p className={styles.missing} role="status">{copy.calendarUnavailable}</p>;

  const width = Math.max(0, data.weeks.length - 1) * STEP + CELL;
  const showDay = (event: MouseEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const scale = box.width / width;
    const x = (event.clientX - box.left) / scale;
    const y = (event.clientY - box.top) / scale;
    const row = Math.floor(y / STEP);
    const found = x % STEP < CELL && y % STEP < CELL ? data.weeks[Math.floor(x / STEP)]?.find((item) => rowOf(item) === row) : undefined;
    if (found?.date === day?.date) return;
    if (!found) return setDay(null);
    // From the corner of the panel, and never past its sides.
    const panel = event.currentTarget.closest("[data-heatmap]")!.getBoundingClientRect();
    setDay({ date: found.date, count: found.count, x: Math.max(110, Math.min(panel.width - 110, event.clientX - panel.left)), y: box.top - panel.top + row * STEP * scale });
  };

  return <>
    <dl className={styles.tiles} data-whole>
      <div className={styles.lead}><dt>{copy.contributions}</dt><dd>{data.totalContributions}</dd></div>
      <div><dt>{copy.currentStreak}</dt><dd>{copy.days(data.currentStreak)}</dd></div>
      <div><dt>{copy.longestStreak}</dt><dd>{copy.days(data.longestStreak)}</dd></div>
      <div><dt>{copy.busiestDay(formatAsOfDate(data.maxDay.date))}</dt><dd>{data.maxDay.count}</dd></div>
      <span data-whole-end hidden />
    </dl>
    <div className={styles.calendar} data-heatmap>
      <h3>{copy.calendar}</h3>
      <p id="calendar-hint" className={styles.hint}>{copy.scrollHint}</p>
      <div ref={setScroller} className={styles.scroller} data-scroll-region data-scroll-fade="true" data-hide-scrollbar="true" tabIndex={0} role="region" aria-label={copy.calendarRegion} aria-describedby="calendar-hint" onScroll={() => { if (day) setDay(null); }}>
        <div className={styles.chart}>
          <div className={styles.months} aria-hidden="true">{data.monthLabels.map(({ month, weekIndex }) => <span key={weekIndex} style={{ left: `${weekIndex * STEP / width * 100}%` }}>{month}</span>)}</div>
          <div className={styles.weekdays} aria-hidden="true">{weekdays.map((name, index) => <span key={index}>{name}</span>)}</div>
          <svg viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden="true" onMouseMove={showDay} onClick={showDay} onMouseLeave={() => setDay(null)}>
            {near ? levelPaths(data.weeks).map((path, level) => <path key={level} data-level={level} d={path} />) : null}
          </svg>
        </div>
      </div>
      <div className={styles.legend} aria-hidden="true"><span>{copy.less}</span>{LEVELS.map((level) => <i key={level} data-level={level} />)}<span>{copy.more}</span></div>
      <table className="sr-only">
        <caption>{copy.perMonth}</caption>
        <thead><tr><th scope="col">{copy.month}</th><th scope="col">{copy.count}</th></tr></thead>
        <tbody>{months(data.weeks).map(({ month, name, count }) => <tr key={month}><th scope="row">{name}</th><td>{count}</td></tr>)}</tbody>
      </table>
      <SyncLabel subject={copy.count} source={data.source} time={data.fetchedAt} />
      {day ? <p className={`m3-tooltip ${styles.tooltip}`} style={{ left: day.x, top: day.y - 8 }} aria-hidden="true"><strong>{copy.contributionCount(day.count)}</strong> {formatAsOfDate(day.date)}</p> : null}
    </div>
  </>;
}
