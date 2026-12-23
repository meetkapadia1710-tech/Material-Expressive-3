import { achievementsPageCopy as copy, type LeetCodePatternItem } from "@/content/achievements";
import styles from "./achievements-page.module.css";

export function Patterns({ patterns }: { patterns: readonly LeetCodePatternItem[] }) {
  return (
    <div className={styles.panel}>
      <h3>{copy.patternsTitle}</h3>
      <ul className="m3-list">
        {patterns.map((pattern) => (
          <li key={pattern.title} className="m3-list-item">
            <span className="m3-list-text"><span className={styles.itemTitle}>{pattern.title}</span><small>{pattern.subtitle}</small></span>
            <span className="m3-tag m3-tag--outline">{pattern.tag}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
