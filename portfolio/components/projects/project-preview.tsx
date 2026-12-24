"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { ProjectStatus } from "@/components/projects/project-status";
import { IconButton } from "@/components/ui/icon-button";
import { Modal, closeDialog } from "@/components/ui/modal";
import { projectCatalogCopy as copy, projectDetailCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import type { DialogSource } from "@/lib/grow-from-source";
import { getPrimaryDesktopMedia, getProjectLiveLinks } from "@/lib/project-media";
import { projectPart } from "@/lib/shared-project";
import styles from "./project-preview.module.css";

/** The short version of a project, with its links, without leaving the list. It grows out of `source`, the card or row, and into the project's page. */
export function ProjectPreview({ project, source, onClose }: { project: Project | null; source: DialogSource; onClose: () => void }) {
  // The last project stays until the closing motion has ended.
  const [shown, setShown] = useState(project);
  if (project && project !== shown) setShown(project);

  const media = shown && getPrimaryDesktopMedia(shown);
  const liveLinks = shown ? getProjectLiveLinks(shown) : [];
  const note = shown?.status === "concept" ? copy.conceptNote : shown?.status === "prototype" ? copy.prototypeNote : null;

  return (
    <Modal open={Boolean(project)} source={source} labelledBy="project-preview-title" onClose={onClose} className={styles.dialog} accent={shown?.slug}>
      {shown ? <>
        <header className="m3-dialog-header">
          <div>
            <h2 id="project-preview-title" className="m3-dialog-title"><span {...projectPart(shown.slug, "title")}>{shown.name}</span></h2>
            <p className={styles.meta}>
              {shown.status ? <ProjectStatus status={shown.status} /> : null}
              <span>{[shown.category, shown.clientProject ? copy.clientProjectNote : null].filter(Boolean).join(" · ")}</span>
            </p>
          </div>
          <IconButton icon="close" variant="tonal" aria-label={copy.previewClose} onClick={closeDialog} />
        </header>
        {media ? <div className={`project-media ${styles.media}`} {...projectPart(shown.slug, "picture")}><ProjectMediaThumb media={media} sizes="(width < 600px) calc(100vw - 32px), 592px" className="project-thumb-img" /></div> : null}
        {shown.tagline ? <p className={styles.lead}>{shown.tagline}</p> : null}
        {shown.problem ? <section><h3>{projectDetailCopy.problem}</h3><p>{shown.problem}</p></section> : null}
        {/* With a page of its own, the features are listed there. */}
        {shown.visibility === "review" && shown.features?.length ? <section><h3>{projectDetailCopy.features}</h3><ul className={styles.features}>{shown.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section> : null}
        {shown.stack?.length ? <section><h3>{projectDetailCopy.stack}</h3><ul className={styles.stack} aria-label={copy.stackLabel}>{shown.stack.map((item) => <li key={item} className="m3-tag m3-tag--inset">{item}</li>)}</ul></section> : null}
        {shown.statusDetail || note ? <p className={styles.note}>{[shown.statusDetail, note].filter(Boolean).join(" ")}</p> : null}
        <footer className={styles.actions}>
          {shown.visibility === "public" ? <Link className="button button-primary button--medium m3-state" href={`/projects/${shown.slug}`}><Icon name="arrow-right" />{copy.openLabel}</Link> : null}
          {liveLinks.map((link) => (
            <a key={link.url} className="button button-secondary button--medium m3-state" href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${copy.liveLabel}${liveLinks.length > 1 ? `: ${link.label}` : ` for ${shown.name}`} (opens in new tab)`}>
              <Icon name="arrow-up-right" />{liveLinks.length > 1 ? link.label : copy.liveLabel}
            </a>
          ))}
          {shown.repoUrl ? <a className="button button-secondary button--medium m3-state" href={shown.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${copy.repoLabel} for ${shown.name} (opens in new tab)`}><Icon name="github" />{copy.repoLabel}</a> : null}
        </footer>
      </> : null}
    </Modal>
  );
}
