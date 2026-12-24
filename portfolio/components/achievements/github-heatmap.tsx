"use client";

import { useEffect, useState } from "react";
import { achievementsPageCopy } from "@/content/achievements";
import { formatAsOfDate } from "@/lib/coding-stats-core";
import type { GitHubCalendarData, GitHubCalendarWithMeta } from "@/lib/github-calendar";
import { ContributionChart, LEVELS } from "./contribution-chart";
import styles from "./github.module.css";
import { SyncLabel } from "./sync-label";

type Calendar = GitHubCalendarData | GitHubCalendarWithMeta;

const copy = achievementsPageCopy.github;

/** The calendar in words: contributions for each month. */
function months(weeks: Calendar["weeks"]) {
  const totals = new Map<string, number>();
  for (const day of weeks.flat()) totals.set(day.date.slice(0, 7), (totals.get(day.date.slice(0, 7)) ?? 0) + day.count);
  return [...totals].map(([month, count]) => ({ month, name: new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }), count }));
}

export function GitHubHeatmap({ initialData }: { initialData: Calendar | null }) {
  const [data, setData] = useState(initialData);

  useEffect(() => {
    if (initialData) return;
    const controller = new AbortController();
    void fetch("/api/github-calendar", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((live) => { if (live?.weeks?.length) setData(live); })
      .catch(() => { /* It keeps saying that the data is not available. */ });
    return () => controller.abort();
  }, [initialData]);

  if (!data) return <p className={styles.missing} role="status">{copy.calendarUnavailable}</p>;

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
      <ContributionChart weeks={data.weeks} monthLabels={data.monthLabels} />
      <div className={styles.legend} aria-hidden="true"><span>{copy.less}</span>{LEVELS.map((level) => <i key={level} data-level={level} />)}<span>{copy.more}</span></div>
      <table className="sr-only">
        <caption>{copy.perMonth}</caption>
        <thead><tr><th scope="col">{copy.month}</th><th scope="col">{copy.count}</th></tr></thead>
        <tbody>{months(data.weeks).map(({ month, name, count }) => <tr key={month}><th scope="row">{name}</th><td>{count}</td></tr>)}</tbody>
      </table>
      <SyncLabel subject={copy.count} source={data.source} time={data.fetchedAt} />
    </div>
  </>;
}
