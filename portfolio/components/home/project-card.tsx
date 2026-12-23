import Link from "next/link";
import { homeCopy } from "@/content/profile";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { Icon } from "../icon";
import { MorphingShape } from "../motion/morphing-shape";
import { SharedProjectElement } from "../motion/shared-project-element";
import { ProjectMediaThumb } from "../projects/project-media-thumb";
import { ProjectStatus } from "../projects/project-status";
import { projectAccentStyle } from "@/lib/project-accent";
import type { ProjectColumns } from "@/lib/project-grid";
import { projectIcon, projectShape } from "@/lib/project-identity";
import { getPrimaryDesktopMedia, getProjectLiveLinks } from "@/lib/project-media";

// The width the picture is shown at, per number of cards in the row.
const mediaSizes: Record<ProjectColumns, string> = {
  1: "(width < 840px) calc(100vw - 32px), 720px",
  2: "(width < 600px) calc(100vw - 32px), (width < 840px) 46vw, 600px",
  3: "(width < 600px) calc(100vw - 32px), (width < 840px) 46vw, 400px",
};

export function ProjectCard({ project, lead = false, index, columns = 2 }: { project: Project; lead?: boolean; index: number; columns?: ProjectColumns }) {
  const primaryMedia = getPrimaryDesktopMedia(project);
  const liveLinks = getProjectLiveLinks(project);
  const hasMultipleLiveLinks = liveLinks.length > 1;
  const wide = columns === 1;

  return <SharedProjectElement as="article" slug={project.slug} scope="home" element="container" className={`project-card project-card--${columns}`} style={projectAccentStyle(project.accentSeed)} data-project-accent={project.accentSeed ? "true" : undefined} data-reveal>
    <div className="project-media">
      {primaryMedia ? <ProjectMediaThumb media={primaryMedia} sizes={mediaSizes[columns]} priority={lead} className="project-thumb-img" /> : (
        <SharedProjectElement slug={project.slug} scope="home" element="shape" className="project-art" ariaHidden>
          <MorphingShape className="project-art-shape" shape={projectShape(project)} hoverShape="blob" focusShape="blob"><Icon name={projectIcon(project)} /></MorphingShape>
        </SharedProjectElement>
      )}
    </div>
    <div className="project-information">
      <div className="project-meta">
        {primaryMedia ? <SharedProjectElement slug={project.slug} scope="home" element="shape" className="project-badge" ariaHidden>
          <MorphingShape className={`project-badge-shape project-badge-shape--${index % 3}`} shape={projectShape(project)} hoverShape="blob" focusShape="blob" pressShape="scalloped">
            <Icon name={projectIcon(project)} />
          </MorphingShape>
        </SharedProjectElement> : null}
        <span className="project-category">
          {[project.category, project.clientProject ? projectCatalogCopy.clientProjectNote : null].filter(Boolean).join(" · ")}
        </span>
        {lead || project.status ? (
          <span className="project-tags">
            {lead ? <span className="m3-tag m3-tag--primary">{homeCopy.projects.featuredLabel}</span> : null}
            {project.status ? <ProjectStatus status={project.status} /> : null}
          </span>
        ) : null}
      </div>
      <h3><Link className="project-title-link" href={`/projects/${project.slug}`} data-project-transition scroll={false}><SharedProjectElement as="span" slug={project.slug} scope="home" element="title">{project.name}</SharedProjectElement><Icon name="arrow-up-right" /></Link></h3>
      {project.tagline ? <p className="project-description">{project.tagline}</p> : null}
      {project.statusDetail ? <p className="project-status-detail">{project.statusDetail}</p> : null}
      {project.stack?.length ? <ul className="stack-list" aria-label={homeCopy.projects.stackLabel}>{project.stack.slice(0, wide ? 6 : 4).map((tool) => <li key={tool}>{tool}</li>)}</ul> : null}
      {project.repoUrl || liveLinks.length ? (
        <div className="project-card-actions">
          {liveLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-text button--small m3-state"
              aria-label={
                hasMultipleLiveLinks
                  ? `${projectCatalogCopy.liveLabel}: ${link.label} (opens in new tab)`
                  : `${projectCatalogCopy.liveLabel} for ${project.name} (opens in new tab)`
              }
            >
              <Icon name="arrow-up-right" />
              <span>{hasMultipleLiveLinks ? link.label : projectCatalogCopy.liveLabel}</span>
            </a>
          ))}
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-text button--small m3-state"
              aria-label={`Source code for ${project.name} on GitHub (opens in new tab)`}
            >
              <Icon name="github" />
              <span>Source</span>
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
    <span data-light />
  </SharedProjectElement>;
}
