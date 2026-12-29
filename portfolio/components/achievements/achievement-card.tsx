import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape, type ShapeName } from "@/components/motion/morphing-shape";
import { achievementsPageCopy as copy } from "@/content/achievements";
import type { Achievement } from "@/content/types";
import { isRealCredentialId } from "@/lib/achievements";
import styles from "./achievements-page.module.css";
import { CopyCredentialId } from "./copy-credential-id";

function documentIcon(label: string): IconName {
  if (/github|repo|code/i.test(label)) return "github";
  if (/case.study|project|demo/i.test(label)) return "layers";
  return /verify/i.test(label) ? "shield" : "file";
}

/** A document that can be opened is a chip. One that cannot is only named. */
function DocumentLabel({ label, url }: { label: string; url: string | null }) {
  if (!url) return <span className={styles.document}><Icon name={documentIcon(label)} />{label}</span>;
  const external = /^https?:/.test(url);
  return (
    <a className="m3-chip" href={url} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
      <Icon name={documentIcon(label)} /><span>{label}{external ? <span className="sr-only">, {copy.newTab}</span> : null}</span><Icon name={external ? "arrow-up-right" : "arrow-right"} />
    </a>
  );
}

/**
 * One card for experience, hackathons and certifications. Every part has its own row
 * in the grid of the list, so the same parts line up from card to card.
 */
function AchievementCard({ entry, icon, shape }: { entry: Achievement; icon: IconName; shape: ShapeName }) {
  const tags = entry.technologies ?? entry.skills ?? [];
  const documents = [...entry.documents ?? []];
  if (entry.url && !documents.some(({ url }) => url === entry.url)) documents.push({ label: copy.entryLinkLabel, url: entry.url });
  const id = isRealCredentialId(entry.credentialId) ? entry.credentialId : null;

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
      {entry.description ? <p className={styles.text}>{entry.description}</p> : null}
      {tags.length ? <ul className={styles.tags} aria-label={copy.tagsLabel}>{tags.map((tag) => <li key={tag} className="m3-tag m3-tag--inset">{tag}</li>)}</ul> : null}
      {documents.length || id ? (
        <ul className={styles.documents} aria-label={copy.documentsLabel}>
          {documents.map((document) => <li key={document.label}><DocumentLabel {...document} /></li>)}
          {id ? <li><CopyCredentialId id={id} /></li> : null}
        </ul>
      ) : null}
    </li>
  );
}

export function AchievementSection({ id, title, first = false, children }: { id: string; title: string; first?: boolean; children: ReactNode }) {
  return <section className={first ? styles.section : `${styles.section} ${styles.later}`} data-later={first ? undefined : ""} id={id} aria-labelledby={`${id}-heading`}><h2 id={`${id}-heading`}>{title}</h2>{children}</section>;
}

export function AchievementCards({ entries, icon, shape }: { entries: readonly Achievement[]; icon: IconName; shape: ShapeName }) {
  return (
    <ul className={styles.cards} data-whole>
      {entries.map((entry) => <AchievementCard key={entry.id} entry={entry} icon={icon} shape={shape} />)}
      <li data-whole-end hidden />
    </ul>
  );
}
