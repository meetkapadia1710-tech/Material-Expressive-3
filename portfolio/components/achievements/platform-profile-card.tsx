import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import type { TileColor } from "@/components/ui/color-tile";
import { achievementsPageCopy as copy } from "@/content/achievements";
import { interfaceCopy } from "@/content/interface";
import type { MergedCodingProfile } from "@/lib/achievements";
import { assertDevCodingStatProvenance } from "@/lib/coding-stats-core";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import styles from "./coding-profiles.module.css";
import { SyncLabel } from "./sync-label";

/** Each platform keeps its form and its place in the palette. LeetCode is only here without its numbers: they have a panel. */
const platforms: Record<string, { mark: string; form: MaterialShapeName; color: TileColor }> = {
  leetcode: { mark: "LC", form: "cookie12", color: "primary-soft" },
  codechef: { mark: "CC", form: "clover8", color: "tertiary" },
  geeksforgeeks: { mark: "GFG", form: "cookie9", color: "primary" },
};

/** The first number leads. The others support it. */
export function PlatformProfileCard({ profile }: { profile: MergedCodingProfile }) {
  if (profile.provenance) assertDevCodingStatProvenance(profile, `PlatformProfileCard(${profile.id})`);
  const platform = platforms[profile.id] ?? { mark: profile.label.slice(0, 2).toUpperCase(), form: "gem", color: "secondary" };
  const [lead, ...support] = [
    { label: copy.problemsLabel, value: profile.problemsSolved, qualifier: profile.problemsQualifier },
    { label: profile.linkId === "geeksforgeeks" ? copy.scoreLabel : copy.ratingLabel, value: profile.rating, qualifier: null },
    { label: profile.support?.label ?? "", value: profile.support?.value ?? null, qualifier: null },
  ].filter(({ value }) => value !== null);

  const content = <>
    <span className="tile-art" aria-hidden="true"><MaterialForm className="tile-form" name={platform.form} /><b>{platform.mark}</b></span>
    <h3>{profile.label}{profile.href ? <Icon name="arrow-up-right" /> : null}</h3>
    {profile.handle ? <p className={styles.handle}>@{profile.handle}</p> : null}
    {lead ? (
      <dl>
        {[lead, ...support].map(({ label, value, qualifier }) => <div key={label}><dt>{label}</dt><dd>{value}{qualifier}</dd></div>)}
      </dl>
    ) : null}
    {lead ? <div className={styles.note}><SyncLabel source={profile.source} time={profile.source === "manual" ? profile.checkedAt ?? profile.updatedAt : profile.fetchedAt ?? profile.updatedAt} /></div> : <p>{copy.sync.unavailable}</p>}
    {profile.href ? <span className="sr-only">, {interfaceCopy.newTab}</span> : null}
  </>;

  const look = { "data-platform": profile.id, "data-tile": platform.color, "data-form-place": "corner", "data-reveal": true };
  return profile.href
    ? <a {...look} className={`tile ${styles.platform} m3-state`} href={profile.href} target="_blank" rel="noopener noreferrer">{content}</a>
    : <div {...look} className={`tile ${styles.platform}`}>{content}</div>;
}
