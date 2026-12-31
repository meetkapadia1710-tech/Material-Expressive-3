"use client";

import Link from "next/link";
import { memo } from "react";
import { Icon } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { ProjectStatus } from "@/components/projects/project-status";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { projectIcon, projectShape } from "@/lib/project-identity";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import { projectPart } from "@/lib/shared-project";
import styles from "./project-catalog.module.css";

/** Chips on a card; the project's page has the full stack. */
const STACK_LIMIT = 4;

// The width the picture is shown at.
const mediaSizes = "(width < 600px) calc(100vw - 32px), 340px";

export type EntryProps = {
  project: Project;
  /** Filtered out: the card stays mounted, so nothing loads or flashes when it returns. */
  hidden: boolean;
  onPreview: (project: Project, pressed: HTMLElement) => void;
};

function ProjectName({ project }: { project: Project }) {
  return <span {...projectPart(project.slug, "title")}>{project.name}</span>;
}

/** Finished work that is not featured: picture, status, title, summary, stack and one action, always in this order. */
export const CatalogCard = memo(function CatalogCard({ project, hidden, onPreview }: EntryProps) {
  const media = getPrimaryDesktopMedia(project);
  const category = [project.category, project.clientProject ? projectCatalogCopy.clientProjectNote : null].filter(Boolean).join(" · ");

  return (
    <article
      className={`project-card ${styles.card}`}
      hidden={hidden}
      data-motion-item
      data-project-accent={project.slug}
      {...projectPart(project.slug, "panel")}
    >
      {media ? (
        <div className={`project-media ${styles.media}`} {...projectPart(project.slug, "picture")}>
          <ProjectMediaThumb media={media} sizes={mediaSizes} className="project-thumb-img" />
        </div>
      ) : (
        <div className={`project-media ${styles.media}`}>
          <div className={`project-art ${styles.art}`} aria-hidden="true" {...projectPart(project.slug, "shape")}>
            <MorphingShape className="project-art-shape" shape={projectShape(project)} hoverShape="blob" focusShape="blob" pressShape="scalloped"><Icon name={projectIcon(project)} filled /></MorphingShape>
          </div>
        </div>
      )}
      <div className={styles.body}>
        <div className={styles.meta}>
          <span>{category}</span>
          {project.status ? <ProjectStatus status={project.status} /> : null}
        </div>
        <h3 className={styles.title}>
          <Link className="project-title-link" href={`/projects/${project.slug}`} scroll={false}><ProjectName project={project} /><Icon name="arrow-up-right" /></Link>
        </h3>
        <p className={styles.summary}>{project.tagline}</p>
        <ul className={styles.stack} aria-label={projectCatalogCopy.stackLabel}>
          {project.stack?.slice(0, STACK_LIMIT).map((item) => <li key={item} className="m3-tag m3-tag--inset">{item}</li>)}
        </ul>
        <div className={styles.action}>
          <button type="button" className="button button-secondary button--small m3-state" aria-haspopup="dialog" aria-label={projectCatalogCopy.previewOf(project.name)} onClick={(event) => onPreview(project, event.currentTarget)}>{projectCatalogCopy.previewLabel}</button>
        </div>
      </div>
      <span data-light />
    </article>
  );
});
