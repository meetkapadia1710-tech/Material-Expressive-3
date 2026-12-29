import type { CSSProperties } from "react";
import { achievementsPageCopy } from "@/content/achievements";
import { formatAsOfDate } from "@/lib/coding-stats-core";
import type { GitHubCalendarData, GitHubCalendarWithMeta } from "@/lib/github-calendar";
import { crowding, largestInRow, monthsOf } from "@/lib/github-year";
import { shapePath } from "@/lib/shapes/material-shapes";
import { ContributionChart } from "./contribution-chart";
import styles from "./github-year.module.css";
import { SyncLabel } from "./sync-label";

const copy = achievementsPageCopy.github;

/**
 * The hero moment at the end of the page: a year on GitHub. Each month is one of Material's forms,
 * as large as what happened in it, and below them is every day. It has no state, so it is made on the server.
 */
export function GitHubYear({ data, late = false }: { data: GitHubCalendarData | GitHubCalendarWithMeta; late?: boolean }) {
  const months = monthsOf(data.weeks);
  return (
    <div className={styles.year} data-year>
      <div className={styles.figures}>
        <dl className={styles.total}><dt>{copy.contributions}</dt><dd>{data.totalContributions.toLocaleString("en-US")}</dd></dl>
        <dl className={styles.facts}>
          <div><dt>{copy.longestStreak}</dt><dd>{copy.days(data.longestStreak)}</dd></div>
          <div><dt>{copy.currentStreak}</dt><dd>{copy.days(data.currentStreak)}</dd></div>
          <div><dt>{copy.busiestDay(formatAsOfDate(data.maxDay.date).split(",")[0])}</dt><dd>{data.maxDay.count.toLocaleString("en-US")}</dd></div>
        </dl>
      </div>
      {/* What comes late does not wait to be seen: nobody looks out for it. On a phone the months are laid out on their own: twelve sizes of numbers take their time. */}
      <ol className={styles.months} data-later="" data-whole data-seen={late ? undefined : "false"} aria-label={copy.perMonth} style={{ "--in-row": largestInRow(months), "--crowding": crowding(months) } as CSSProperties}>
        {months.map(({ id, name, label, count, share, form, tone }, index) => (
          <li key={id} className={styles.month} data-tone={tone} data-empty={count ? undefined : ""} style={{ "--share": share.toFixed(3), "--turn": index, "--letters": Math.min(1, 3 / String(count).length).toFixed(2) } as CSSProperties}>
            <span className="sr-only">{copy.inMonth(name, count)}</span>
            {count ? <svg viewBox="0 0 100 100" aria-hidden="true"><path d={shapePath(form, 100)} /></svg> : null}
            {count ? <b aria-hidden="true">{count}</b> : null}
            <span className={styles.label} aria-hidden="true">{label}</span>
          </li>
        ))}
        <li data-whole-end hidden />
      </ol>
      <ContributionChart weeks={data.weeks} monthLabels={data.monthLabels} />
      <div className={styles.note}><SyncLabel subject={copy.count} source={data.source} time={data.fetchedAt} /></div>
    </div>
  );
}
