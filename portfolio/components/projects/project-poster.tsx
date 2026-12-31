import Link from "next/link";
import { memo } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { ProjectName } from "@/components/projects/project-name";
import { IconButton } from "@/components/ui/icon-button";
import { projectCatalogCopy as copy } from "@/content/projects";
import { projectForm, projectIcon, statusIcons } from "@/lib/project-identity";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import { projectPart } from "@/lib/shared-project";
import type { EntryProps } from "./catalog-card";
import styles from "./project-poster.module.css";

/** How high a name may get, in widths of its room: over the whole page, and in a column. */
const LOW = 0.2;
const HIGH = 0.4;

// A picture is higher than what can be seen of it, and wider than that.
const wideSizes = "(width < 600px) 110vw, (width < 1440px) 78vw, 940px";
const pairSizes = "(width < 600px) 110vw, (width < 1440px) 56vw, 640px";

/**
 * A featured project: its own color, its name as large as it fits, and its picture in the project's
 * form. All of it is the link, and it grows into the page that begins in the same way.
 */
export const ProjectPoster = memo(function ProjectPoster({ project, wide, strong, place, first = false, later = false, hidden, onPreview }: EntryProps & {
  /** Has the row to itself. */
  wide: boolean;
  /** The main color of the project, or its light one. They take turns. */
  strong: boolean;
  /** "2 / 8": which of those that are shown. */
  place: string;
  /** Its picture is on the first screen. */
  first?: boolean;
  /** Below the first screen of a phone, and no filter has changed the page yet. */
  later?: boolean;
}) {
  const media = getPrimaryDesktopMedia(project);
  const { form, change } = projectForm(project);
  const category = [project.category, project.clientProject ? copy.clientProjectNote : null].filter(Boolean).join(" · ");

  return (
    <article
      className={`project-card ${styles.poster} ${wide ? styles.wide : styles.pair}`}
      hidden={hidden}
      data-motion-item
      data-turns
      data-poster
      data-wide={wide || undefined}
      data-strong={strong || undefined}
      data-later={later ? "phone" : undefined}
      data-project-accent={project.slug}
      {...projectPart(project.slug, "panel")}
    >
      <div className={styles.top}>
        <p>
          <span>{category}</span>
          {project.status ? <span className={styles.status}><Icon name={statusIcons[project.status]} filled />{copy.statusLabels[project.status]}</span> : null}
        </p>
        <span className={styles.place} aria-hidden="true">{place}</span>
      </div>
      <h3>
        <Link className={`project-title-link ${styles.link}`} href={`/projects/${project.slug}`} scroll={false}><span {...projectPart(project.slug, "title")}><ProjectName name={project.name} low={LOW} high={HIGH} look={styles} /></span></Link>
      </h3>
      {project.tagline ? <p className={styles.tagline}>{project.tagline}</p> : null}
      <div className={styles.art} data-decoration>
        {/* Each has a box that ends at the edge of the poster: on the way to the page nothing around them cuts them off. */}
        <span className={styles.cut} data-cuts aria-hidden="true" {...projectPart(project.slug, "shape")}>
          <MaterialForm className={styles.form} name={form} change={change} />
          {media ? null : <span className={styles.mark}><Icon name={projectIcon(project)} filled /></span>}
        </span>
        {media ? <span className={styles.cut} data-cuts {...projectPart(project.slug, "picture")}>
          <MaterialForm className={styles.picture} name={form} change={change}><ProjectMediaThumb media={media} sizes={wide ? wideSizes : pairSizes} priority={first} className="project-thumb-img" /></MaterialForm>
        </span> : null}
      </div>
      <div className={styles.actions}>
        <span className={`button button--medium ${styles.open}`} aria-hidden="true">{copy.posterLabel}<Icon name="arrow-right" /></span>
        <IconButton icon="expand" size="medium" className={styles.preview} aria-haspopup="dialog" aria-label={copy.previewOf(project.name)} onClick={(event) => onPreview(project, event.currentTarget)} />
      </div>
      <span data-light />
    </article>
  );
});
