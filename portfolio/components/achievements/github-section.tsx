import { Icon } from "@/components/icon";
import { achievementsPageCopy } from "@/content/achievements";
import { interfaceCopy } from "@/content/interface";
import type { CodingStatsBundle } from "@/lib/coding-stats";
import { formatAsOfDate } from "@/lib/coding-stats-core";
import { getCachedGitHubStats, getGitHubStats, type GitHubStats, type GitHubStatsWithMeta } from "@/lib/github";
import { getCachedGitHubCalendar, getGitHubCalendar, type GitHubCalendarData, type GitHubCalendarWithMeta } from "@/lib/github-calendar";
import { AchievementSection } from "./achievement-section";
import { GitHubYear } from "./github-year";
import { GitHubYearLater } from "./github-year-later";
import styles from "./github.module.css";
import { SyncLabel } from "./sync-label";

const copy = achievementsPageCopy.github;

export async function GitHubSection({ codingStats }: { codingStats?: CodingStatsBundle | null } = {}) {
  let stats: GitHubStatsWithMeta | GitHubStats | null = null;
  let calendar: GitHubCalendarWithMeta | GitHubCalendarData | null = null;

  if (codingStats !== undefined) {
    stats = codingStats?.github.stats ?? null;
    calendar = codingStats?.github.calendar ?? null;
  } else if (process.env.NODE_TEST_CONTEXT) {
    [stats, calendar] = await Promise.all([getGitHubStats(), getGitHubCalendar()]);
  } else {
    [stats, calendar] = await Promise.all([getCachedGitHubStats(), getCachedGitHubCalendar()]);
  }

  return (
    <AchievementSection id="achievement-github" title={interfaceCopy.github.title}>
      {calendar ? <GitHubYear data={calendar} /> : <GitHubYearLater />}
      <div data-platform-scheme="github">
        {stats ? <>
          <div className={styles.lists}>
            {stats.languages.length ? (
              <div>
                <h3>{copy.languages}</h3>
                <ul>{stats.languages.map(([language, count]) => <li key={language}><span>{language}</span><span>{copy.repositoryCount(count)}</span></li>)}</ul>
              </div>
            ) : null}
            {stats.recent.length ? (
              <div>
                <h3>{copy.recent}</h3>
                <ul>
                  {stats.recent.map((repo) => (
                    <li key={repo.html_url}>
                      <a className="m3-state" href={repo.html_url} target="_blank" rel="noopener noreferrer">
                        <span>{repo.name}<span className="sr-only">, {interfaceCopy.newTab}</span></span>
                        {repo.language ? <span className={styles.language}>{repo.language}</span> : null}
                        <time dateTime={repo.updated_at}>{formatAsOfDate(repo.updated_at)}</time>
                        <Icon name="arrow-up-right" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
          <SyncLabel subject={copy.repositories} source={"source" in stats ? stats.source : "live"} time={"fetchedAt" in stats ? stats.fetchedAt : null} />
        </> : <p className={styles.missing}>{copy.repositoriesUnavailable}</p>}
      </div>
    </AchievementSection>
  );
}
