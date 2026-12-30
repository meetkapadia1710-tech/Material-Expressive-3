"use client";

import Link from "next/link";
import { memo } from "react";
import { Icon } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { ProjectStatus } from "@/components/projects/project-status";
import { hasProjectDetails, projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { projectIcon, projectShape, statusIcons } from "@/lib/project-identity";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import { projectPart } from "@/lib/shared-project";
import styles from "./project-catalog.module.css";

/** Chips on a card; the project's page has the full stack. */
const STACK_LIMIT = 4;

export type CardSize = "hero" | "large" | "medium";

// The width the picture is shown at.
const mediaSizes: Record<CardSize, string> = {
  hero: "(width < 840px) calc(100vw - 32px), 740px",
  large: "(width < 600px) calc(100vw - 32px), (width < 840px) 46vw, 600px",
  medium: "(width < 600px) calc(100vw - 32px), 340px",
};
const thirdMediaSizes = "(width < 600px) calc(100vw - 32px), (width < 840px) 46vw, 400px";

type EntryProps = {
  project: Project;
  /** Filtered out: the card stays mounted, so nothing loads or flashes when it returns. */
  hidden: boolean;
  onPreview: (project: Project, pressed: HTMLElement) => void;
};

function ProjectName({ project }: { project: Project }) {
  return <span {...projectPart(project.slug, "title")}>{project.name}</span>;
}

/** Picture, status, title, summary, stack and one action, always in this order. */
export const CatalogCard = memo(function CatalogCard({ project, size, third = false, single = false, later = false, hidden, onPreview }: EntryProps & {
  size: CardSize;
  /** In a row of three, from 840px. */
  third?: boolean;
  /** Below the first screen of a phone, and no filter has changed the page yet. */
  later?: boolean;
  /** Has no neighbor where the cards go in pairs, from 600 to 839px. */
  single?: boolean;
}) {
  const media = getPrimaryDesktopMedia(project);
  const category = [project.category, project.clientProject ? projectCatalogCopy.clientProjectNote : null].filter(Boolean).join(" · ");

  return (
    <article
      className={["project-card", styles.card, styles[size], third && styles.third, single && styles.single].filter(Boolean).join(" ")}
      hidden={hidden}
      data-motion-item
      data-later={later ? "phone" : undefined}
      data-project-accent={project.slug}
      {...projectPart(project.slug, "panel")}
    >
      {media ? (
        <div className={`project-media ${styles.media}`} {...projectPart(project.slug, "picture")}>
          <ProjectMediaThumb media={media} sizes={third ? thirdMediaSizes : mediaSizes[size]} priority={size === "hero"} className="project-thumb-img" />
        </div>
      ) : (
        <div className={`project-media ${styles.media}`}>
          <div className={`project-art ${styles.art}`} aria-hidden="true" {...projectPart(project.slug, "shape")}>
            <MorphingShape className="project-art-shape" shape={projectShape(project)} hoverShape="blob" focusShape="blob" pressShape="scalloped"><Icon name={projectIcon(project)} filled /></MorphingShape>
          </div>
        </div>
      )}
      {/* Centered beside the picture, so it waits for its last line on a slow connection. */}
      <div className={styles.body} data-whole={size === "hero" || undefined}>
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
          <button type="button" className={`button ${size === "hero" ? "button-primary button--medium" : "button-secondary button--small"} m3-state`} aria-haspopup="dialog" aria-label={projectCatalogCopy.previewOf(project.name)} onClick={(event) => onPreview(project, event.currentTarget)}>{projectCatalogCopy.previewLabel}</button>
        </div>
        {size === "hero" ? <span data-whole-end hidden /> : null}
      </div>
      <span data-light />
    </article>
  );
});

/** A prototype or concept: one row that opens its page, or its preview when it has no page. With nothing but a name it only lists it. */
export const ExplorationRow = memo(function ExplorationRow({ project, hidden, onPreview }: EntryProps) {
  const opens = !hasProjectDetails(project) ? null : project.visibility === "public" ? "page" : "preview";
  const content = <>
    <span className={styles.rowIcon} aria-hidden="true" data-project-accent={project.slug} {...projectPart(project.slug, "shape")}>
      <MorphingShape className={styles.rowShape} plain shape="circle" hoverShape="cookie" focusShape="cookie" pressShape="roundedSquare">{project.status ? <Icon name={statusIcons[project.status]} filled /> : null}</MorphingShape>
    </span>
    <span className={`m3-list-text ${styles.rowText}`}>
      <ProjectName project={project} />
      {project.tagline ? <small>{project.tagline}</small> : null}
    </span>
    {opens === "page" ? <Icon name="arrow-up-right" /> : null}
  </>;
  return (
    <li hidden={hidden} data-motion-item>
      {opens === "page"
        ? <Link className="m3-list-item m3-state" href={`/projects/${project.slug}`} data-shape-scope scroll={false} {...projectPart(project.slug, "panel")}>{content}</Link>
        : opens === "preview"
          ? <button type="button" className="m3-list-item m3-state" aria-haspopup="dialog" data-shape-scope onClick={(event) => onPreview(project, event.currentTarget)}>{content}</button>
          : <div className="m3-list-item">{content}</div>}
    </li>
  );
});
