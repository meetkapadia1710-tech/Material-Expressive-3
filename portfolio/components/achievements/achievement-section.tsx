import type { ReactNode } from "react";
import styles from "./achievements-page.module.css";

export function AchievementSection({ id, title, text, first = false, children }: { id: string; title: string; text?: string; first?: boolean; children: ReactNode }) {
  return <section className={first ? styles.section : `${styles.section} ${styles.later}`} data-later={first ? undefined : ""} id={id} aria-labelledby={`${id}-heading`}><h2 id={`${id}-heading`}>{title}</h2>{text ? <p className={styles.hint}>{text}</p> : null}{children}</section>;
}
