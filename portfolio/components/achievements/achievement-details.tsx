import { Icon, type IconName } from "@/components/icon";
import { achievementsPageCopy as copy } from "@/content/achievements";
import { interfaceCopy } from "@/content/interface";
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
      <Icon name={documentIcon(label)} /><span>{label}{external ? <span className="sr-only">, {interfaceCopy.newTab}</span> : null}</span><Icon name={external ? "arrow-up-right" : "arrow-right"} />
    </a>
  );
}

/** What an entry was about, with its skills and documents: on a card, or in the dialog of a certificate. */
export function AchievementDetails({ entry }: { entry: Achievement }) {
  const tags = entry.technologies ?? entry.skills ?? [];
  const documents = [...entry.documents ?? []];
  if (entry.url && !documents.some(({ url }) => url === entry.url)) documents.push({ label: copy.entryLinkLabel, url: entry.url });
  const id = isRealCredentialId(entry.credentialId) ? entry.credentialId : null;

  return <>
    {entry.description ? <p className={styles.text}>{entry.description}</p> : null}
    {tags.length ? <ul className={styles.tags} aria-label={copy.tagsLabel}>{tags.map((tag) => <li key={tag} className="m3-tag m3-tag--inset">{tag}</li>)}</ul> : null}
    {documents.length || id ? (
      <ul className={styles.documents} aria-label={copy.documentsLabel}>
        {documents.map((document) => <li key={document.label}><DocumentLabel {...document} /></li>)}
        {id ? <li><CopyCredentialId id={id} /></li> : null}
      </ul>
    ) : null}
  </>;
}
