"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RollingText } from "@/components/ui/rolling-text";
import { achievementsPageCopy, type LeetCodeBreakdown } from "@/content/achievements";
import { assertDevCodingStatProvenance } from "@/lib/coding-stats-core";
import { triggerFeedback } from "@/lib/sound-engine";
import { mountSeenMarks } from "@/lib/when-seen";
import styles from "./coding-profiles.module.css";
import { SyncLabel } from "./sync-label";

const copy = achievementsPageCopy.leetCode;
const levels = ["easy", "medium", "hard"] as const;
type Level = (typeof levels)[number];
const choices = ["all", ...levels] as const;

const RADIUS = 100;
const STROKE = 24;
/** Between two rounded ends. */
const GAP = 8;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** A round end adds half the stroke on each side, so a segment is that much shorter than its share. */
export function ringSegments(counts: readonly number[]) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  let start = 0;
  return counts.map((count) => {
    const share = total ? count / total * CIRCUMFERENCE : 0;
    const segment = { length: Math.max(0.01, share - STROKE - GAP), start: start + (STROKE + GAP) / 2 };
    start += share;
    return segment;
  });
}

/** The hero moment of /achievements. Every number comes from the one stats source. */
export function LeetCodeWidget({ stats }: { stats: LeetCodeBreakdown | null }) {
  const [choice, setChoice] = useState<"all" | Level>("all");
  const panel = useRef<HTMLDivElement>(null);
  const shown = stats !== null;
  // The numbers may arrive when the page has already looked for its marks.
  useEffect(() => shown && panel.current ? mountSeenMarks(panel.current) : undefined, [shown]);
  if (!stats) return null;
  assertDevCodingStatProvenance(stats, "LeetCodeWidget");

  // The total is the sum of its parts, so the ring, the bars and the number always agree.
  const total = levels.reduce((sum, level) => sum + stats[level].count, 0) || stats.total;
  const segments = ringSegments(levels.map((level) => stats[level].count));
  const state = (level: Level) => choice === level ? "on" : choice === "all" ? undefined : "off";

  return (
    <div ref={panel} className={styles.hero} data-platform-scheme="leetcode" data-leetcode data-whole>
      <div className={styles.ring} data-seen="false">
        <svg viewBox="0 0 240 240" role="img" aria-label={copy.ringLabel(total, stats.easy.count, stats.medium.count, stats.hard.count)}>
          {levels.map((level, index) => stats[level].count ? (
            <circle
              key={level}
              data-level={level}
              data-state={state(level)}
              style={{ "--order": index } as CSSProperties}
              cx="120" cy="120" r={RADIUS} strokeWidth={STROKE}
              strokeDasharray={`${segments[index].length} ${CIRCUMFERENCE}`}
              strokeDashoffset={-segments[index].start}
            />
          ) : null)}
        </svg>
        <p className={styles.total} aria-hidden="true">
          <strong><RollingText>{`${choice === "all" ? total : stats[choice].count}`}</RollingText></strong>
          <span>{choice === "all" ? copy.solved : copy.levels[choice]}</span>
        </p>
      </div>
      <div className={styles.breakdown}>
        <h3>{copy.title}</h3>
        <fieldset className="m3-connected">
          <legend className="sr-only">{copy.difficulty}</legend>
          {choices.map((value) => (
            <label key={value} className="m3-connected-item m3-state">
              <input className="sr-only" type="radio" name="leetcode-difficulty" value={value} checked={choice === value} onChange={() => { triggerFeedback("tab"); setChoice(value); }} />
              {copy.levels[value]}
            </label>
          ))}
        </fieldset>
        <ul className={styles.levels} data-seen="false">
          {levels.map((level, index) => (
            <li key={level} data-level={level} data-state={state(level)} style={{ "--order": index } as CSSProperties}>
              <span>{copy.levels[level]}</span>
              <strong><RollingText>{`${stats[level].count}`}</RollingText></strong>
              <small>{stats[level].percentage}%</small>
              <span className={styles.bar} style={{ "--share": `${stats[level].percentage}%` } as CSSProperties} aria-hidden="true"><i /></span>
            </li>
          ))}
        </ul>
        <SyncLabel source={stats.source} time={stats.fetchedAt} />
      </div>
      <span data-whole-end hidden />
    </div>
  );
}
