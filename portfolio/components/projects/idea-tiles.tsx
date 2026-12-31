import Link from "next/link";
import { memo } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { hasProjectDetails } from "@/content/projects";
import type { Project } from "@/content/types";
import { ideaLook } from "@/lib/idea-looks";
import { projectPart } from "@/lib/shared-project";
import type { EntryProps } from "./catalog-card";
import styles from "./idea-tiles.module.css";

type IdeaProps = EntryProps & {
  /** Its place in the whole list. */
  index: number;
};

/** What a press opens: its page, or its preview when it has no page. With nothing but a name it is only listed. */
const opens = (project: Project) => !hasProjectDetails(project) ? null : project.visibility === "public" ? "page" : "preview";

/** A prototype: a tile of color. All of it is the link or the button. */
export const PrototypeTile = memo(function PrototypeTile({ project, index, columns, hidden, onPreview }: IdeaProps & {
  /** Of six, from 600px. */
  columns: number;
}) {
  const { color, form, icon } = ideaLook(project, index);
  const way = opens(project);
  const name = <span {...projectPart(project.slug, "title")}>{project.name}</span>;
  return (
    <li className={`tile ${styles.prototype}`} data-tile={color} data-form-place="corner" data-columns={columns} data-shape-scope={way ? true : undefined} hidden={hidden} data-motion-item {...(way === "page" ? projectPart(project.slug, "panel") : null)}>
      <div className="tile-art"><MaterialForm className="tile-form" name={form} aria-hidden="true" /><Icon name={icon} filled /></div>
      <h4>
        {way === "page" ? <Link className={styles.open} href={`/projects/${project.slug}`} scroll={false}>{name}</Link>
          : way === "preview" ? <button type="button" className={styles.open} aria-haspopup="dialog" onClick={(event) => onPreview(project, event.currentTarget)}>{name}</button>
          : name}
      </h4>
      {project.tagline ? <p>{project.tagline}</p> : null}
    </li>
  );
});

/** A concept: one of Material's forms with the name on it. One that has a page is a link and has a strong color. */
export const ConceptForm = memo(function ConceptForm({ project, index, hidden, onPreview }: IdeaProps) {
  const { color, form, change, icon } = ideaLook(project, index);
  const way = opens(project);
  const content = <>
    <span className={styles.art} aria-hidden="true" {...projectPart(project.slug, "shape")}><MaterialForm className={styles.form} name={form} change={way ? change : undefined} /></span>
    <span className={styles.label}>
      <Icon name={icon} filled />
      <span className={styles.name} {...projectPart(project.slug, "title")}>{project.name}</span>
      {project.shortName ? <span className={styles.short} aria-hidden="true">{project.shortName}</span> : null}
      {way ? <Icon name="arrow-up-right" /> : null}
    </span>
  </>;
  return (
    <li className={styles.concept} data-tile={way ? "primary" : color} data-project-accent={way ? project.slug : undefined} data-short={project.shortName ? true : undefined} data-shape-scope={way ? true : undefined} hidden={hidden} data-motion-item>
      {way === "page" ? <Link className={styles.idea} href={`/projects/${project.slug}`} scroll={false} {...projectPart(project.slug, "panel")}>{content}</Link>
        : way === "preview" ? <button type="button" className={styles.idea} aria-haspopup="dialog" onClick={(event) => onPreview(project, event.currentTarget)}>{content}</button>
        : <div className={styles.idea}>{content}</div>}
    </li>
  );
});
