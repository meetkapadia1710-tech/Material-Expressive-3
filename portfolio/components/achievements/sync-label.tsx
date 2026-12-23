import { achievementsPageCopy } from "@/content/achievements";
import { CODING_STATS_REVALIDATE_SECONDS, formatAsOfDate, formatAsOfDateTime, type CodingStatsSource } from "@/lib/coding-stats-core";
import styles from "./achievements-page.module.css";

const copy = achievementsPageCopy.sync;

/** When the numbers were really fetched, and how often that happens. */
export function SyncLabel({ subject, source, time }: { subject?: string; source?: CodingStatsSource; time?: string | null }) {
  const lead = copy[source ?? "live"];
  const manual = source === "manual";
  return (
    <p className={styles.sync}>
      <span>
        {subject ? `${subject}: ${lead.toLowerCase()}` : lead}{" "}
        {/* The browser may write the space before AM or PM in another way than the server. */}
        {time ? <time dateTime={time} suppressHydrationWarning>{manual ? formatAsOfDate(time) : formatAsOfDateTime(time)}</time> : copy.unknownTime}
      </span>{" "}
      <span>{manual ? copy.manualInterval : copy.interval(CODING_STATS_REVALIDATE_SECONDS / 60)}</span>
    </p>
  );
}
