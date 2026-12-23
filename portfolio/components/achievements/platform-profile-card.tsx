import { Icon } from "@/components/icon";
import { MorphingShape, type ShapeName } from "@/components/motion/morphing-shape";
import { achievementsPageCopy as copy } from "@/content/achievements";
import type { MergedCodingProfile } from "@/lib/achievements";
import { assertDevCodingStatProvenance } from "@/lib/coding-stats-core";
import styles from "./coding-profiles.module.css";
import { SyncLabel } from "./sync-label";

/** Each platform keeps one shape, also when the palette changes. */
const platforms: Record<string, { mark: string; shape: ShapeName; hoverShape: ShapeName }> = {
  leetcode: { mark: "LC", shape: "cookie", hoverShape: "roundedSquare" },
  codechef: { mark: "CC", shape: "diamond", hoverShape: "circle" },
  geeksforgeeks: { mark: "GFG", shape: "clover", hoverShape: "cookie" },
};

/** The first number leads. The others support it. */
export function PlatformProfileCard({ profile }: { profile: MergedCodingProfile }) {
  if (profile.provenance) assertDevCodingStatProvenance(profile, `PlatformProfileCard(${profile.id})`);
  const platform = platforms[profile.id] ?? { mark: profile.label.slice(0, 2).toUpperCase(), shape: "roundedSquare", hoverShape: "circle" };
  const [lead, ...support] = [
    { label: copy.problemsLabel, value: profile.problemsSolved, qualifier: profile.problemsQualifier },
    { label: profile.linkId === "geeksforgeeks" ? copy.scoreLabel : copy.ratingLabel, value: profile.rating, qualifier: null },
    { label: profile.support?.label ?? "", value: profile.support?.value ?? null, qualifier: null },
  ].filter(({ value }) => value !== null);

  const content = <>
    <div className={styles.platformHead}>
      <MorphingShape className={styles.mark} shape={platform.shape} hoverShape={platform.hoverShape}><span aria-hidden="true">{platform.mark}</span></MorphingShape>
      <div className={styles.platformName}>
        <h3>{profile.label}</h3>
        {profile.handle ? <span>@{profile.handle}</span> : null}
      </div>
      {profile.href ? <Icon name="arrow-up-right" /> : null}
    </div>
    {lead ? (
      <dl className={styles.metrics}>
        {[lead, ...support].map(({ label, value, qualifier }) => <div key={label}><dt>{label}</dt><dd>{value}{qualifier}</dd></div>)}
      </dl>
    ) : null}
    {lead ? <SyncLabel source={profile.source} time={profile.source === "manual" ? profile.checkedAt ?? profile.updatedAt : profile.fetchedAt ?? profile.updatedAt} /> : <p className={styles.unavailable}>{copy.sync.unavailable}</p>}
    {profile.href ? <span className="sr-only">, {copy.newTab}</span> : null}
  </>;

  return profile.href
    ? <a className={`${styles.platform} m3-state headerArt`} href={profile.href} target="_blank" rel="noopener noreferrer" data-platform-scheme={profile.id}>{content}</a>
    : <div className={styles.platform} data-platform-scheme={profile.id}>{content}</div>;
}
