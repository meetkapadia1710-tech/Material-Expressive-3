import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape, type ShapeName } from "@/components/motion/morphing-shape";
import type { Achievement } from "@/content/types";
import { AchievementDetails } from "./achievement-details";
import styles from "./achievements-page.module.css";

/**
 * One card for experience and hackathons. Every part has its own row
 * in the grid of the list, so the same parts line up from card to card.
 */
function AchievementCard({ entry, icon, shape }: { entry: Achievement; icon: IconName; shape: ShapeName }) {
  return (
    <li className={styles.card}>
      <div className={styles.head}>
        <MorphingShape className={styles.shape} shape={shape}><Icon name={icon} /></MorphingShape>
        {entry.dateLabel ? <p>{entry.dateLabel}</p> : null}
        {entry.timeConstraint ? <span className="m3-tag m3-tag--inset">{entry.timeConstraint}</span> : null}
      </div>
      <div className={styles.title}>
        <h3>{entry.title}</h3>
        {entry.organization ? <p>{entry.organization}</p> : null}
      </div>
      <AchievementDetails entry={entry} />
    </li>
  );
}

export function AchievementSection({ id, title, text, first = false, children }: { id: string; title: string; text?: string; first?: boolean; children: ReactNode }) {
  return <section className={first ? styles.section : `${styles.section} ${styles.later}`} data-later={first ? undefined : ""} id={id} aria-labelledby={`${id}-heading`}><h2 id={`${id}-heading`}>{title}</h2>{text ? <p className={styles.hint}>{text}</p> : null}{children}</section>;
}

export function AchievementCards({ entries, icon, shape }: { entries: readonly Achievement[]; icon: IconName; shape: ShapeName }) {
  return (
    <ul className={styles.cards} data-whole>
      {entries.map((entry) => <AchievementCard key={entry.id} entry={entry} icon={icon} shape={shape} />)}
      <li data-whole-end hidden />
    </ul>
  );
}
