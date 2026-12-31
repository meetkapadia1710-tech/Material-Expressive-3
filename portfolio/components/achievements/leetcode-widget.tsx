"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { RollingText } from "@/components/ui/rolling-text";
import { achievementsPageCopy, type LeetCodeBreakdown } from "@/content/achievements";
import { interfaceCopy } from "@/content/interface";
import { formShares } from "@/lib/coding-looks";
import { assertDevCodingStatProvenance } from "@/lib/coding-stats-core";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import { mountSeenMarks } from "@/lib/when-seen";
import styles from "./coding-profiles.module.css";
import { SyncLabel } from "./sync-label";

const copy = achievementsPageCopy.leetCode;
const levels = [["easy", "cookie12"], ["medium", "flower"], ["hard", "softBurst"]] as const satisfies readonly (readonly [string, MaterialShapeName])[];

/** The hero moment of /achievements: a form for each level, as large as what was solved in it. Every number comes from the one stats source. */
export function LeetCodeWidget({ stats, href }: { stats: LeetCodeBreakdown | null; href?: string | null }) {
  const panel = useRef<HTMLDivElement>(null);
  const shown = stats !== null;
  // The numbers may arrive when the page has already looked for its marks.
  useEffect(() => shown && panel.current ? mountSeenMarks(panel.current) : undefined, [shown]);
  if (!stats) return null;
  assertDevCodingStatProvenance(stats, "LeetCodeWidget");

  const counts = levels.map(([level]) => stats[level].count);
  // The total is the sum of its parts, so the numbers always agree.
  const total = `${counts.reduce((sum, count) => sum + count, 0) || stats.total}`;
  const shares = formShares(counts);

  return (
    <div ref={panel} className={styles.hero} data-leetcode data-whole>
      <h3>{href ? <a className="m3-state" href={href} target="_blank" rel="noopener noreferrer">{copy.title}<Icon name="arrow-up-right" /><span className="sr-only">, {interfaceCopy.newTab}</span></a> : copy.title}</h3>
      <p className={styles.solved} id="leetcode-solved">{copy.solved}</p>
      <p className={styles.total} aria-labelledby="leetcode-solved leetcode-total" style={{ "--digits": Math.max(3, total.length) } as CSSProperties}><strong id="leetcode-total"><RollingText>{total}</RollingText></strong></p>
      <ul className={styles.levels} data-seen="false" style={{ "--shares": shares.reduce((sum, share) => sum + share, 0).toFixed(3) } as CSSProperties}>
        {levels.map(([level, form], index) => (
          <li key={level} data-level={level} style={{ "--share": shares[index].toFixed(3), "--turn": index, "--letters": Math.min(1.16, 3 / `${counts[index]}`.length).toFixed(2) } as CSSProperties}>
            <span className={styles.form}><MaterialForm name={form} aria-hidden="true" /><strong><RollingText>{`${counts[index]}`}</RollingText></strong></span>
            <span>{copy.levels[level]}</span>
            <small>{stats[level].percentage}%</small>
          </li>
        ))}
      </ul>
      <div className={styles.note}><SyncLabel source={stats.source} time={stats.fetchedAt} /></div>
      <span data-whole-end hidden />
    </div>
  );
}
