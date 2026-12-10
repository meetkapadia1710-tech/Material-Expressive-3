import Link from "next/link";
import { homeCopy } from "@/content/profile";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { Icon } from "../icon";
import { MorphingShape, type ShapeName } from "../motion/morphing-shape";
import { SharedProjectElement } from "../motion/shared-project-element";
import { ProjectMediaThumb } from "../projects/project-media-thumb";
import { projectAccentStyle } from "@/lib/project-accent";
import { getPrimaryDesktopMedia, getProjectLiveLinks } from "@/lib/project-media";

const projectShapes: ShapeName[] = ["roundedSquare", "circle", "blob", "scalloped", "roundedSquare"];

export function ProjectCard({ project, lead = false, index }: { project: Project; lead?: boolean; index: number }) {
  const primaryMedia = getPrimaryDesktopMedia(project);
  const liveLinks = getProjectLiveLinks(project);
  const hasMultipleLiveLinks = liveLinks.length > 1;
  const thumbSizes = lead
    ? "(max-width: 1023px) calc(100vw - 32px), 520px"
    : "(max-width: 767px) calc(100vw - 32px), 460px";

  return <SharedProjectElement as="article" slug={project.slug} scope="home" element="container" className={`project-card project-tone-${index % 5}${lead ? " project-lead" : ""}`} style={projectAccentStyle(project.accentSeed)} data-project-accent={project.accentSeed ? "true" : undefined}>
    <div
      className={`project-art${primaryMedia ? " project-art--has-media" : ""}`}
      data-decoration={primaryMedia ? undefined : true}
      aria-hidden={primaryMedia ? undefined : true}
    >
      {primaryMedia ? (
        <ProjectMediaThumb
          media={primaryMedia}
          sizes={thumbSizes}
          className="project-thumb-img"
        />
      ) : (
        <>
          <span className="project-number">{String(project.order).padStart(2, "0")}</span>
          <SharedProjectElement slug={project.slug} scope="home" element="shape" className="project-symbol" ariaHidden>
            <MorphingShape className={`project-symbol-shape symbol-${index % 5}`} shape={projectShapes[index % projectShapes.length]} viewShape="scalloped" hoverShape="blob" focusShape="circle" pressShape="scalloped" morphOnView>
              <Icon name={index === 0 ? "code" : index === 1 ? "spark" : "layers"} />
            </MorphingShape>
          </SharedProjectElement>
          <span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" />
          {lead ? <span className="art-tag">{homeCopy.projects.featuredLabel}<Icon name="spark" /></span> : null}
        </>
      )}
    </div>
    <div className="project-information">
      <div className="project-meta">
        <span className="project-meta-main">
          {primaryMedia ? (
            <SharedProjectElement slug={project.slug} scope="home" element="shape" className="project-meta-shape" ariaHidden>
              <MorphingShape className={`project-symbol-shape symbol-${index % 5}`} shape={projectShapes[index % projectShapes.length]} viewShape="scalloped" hoverShape="blob" focusShape="circle" pressShape="scalloped" morphOnView>
                <Icon name={index === 0 ? "code" : index === 1 ? "spark" : "layers"} />
              </MorphingShape>
            </SharedProjectElement>
          ) : null}
          {project.category || project.clientProject ? (
            <span>
              {project.category}
              {project.clientProject ? (project.category ? ` · ${projectCatalogCopy.clientProjectNote}` : projectCatalogCopy.clientProjectNote) : null}
            </span>
          ) : null}
        </span>
        <span className="project-meta-badges">
          {lead && primaryMedia ? <span className="lead-featured-pill">{homeCopy.projects.featuredLabel}</span> : null}
          {project.status ? <span className="status-pill"><span aria-hidden="true" />{homeCopy.projects.statusLabels[project.status]}</span> : null}
        </span>
      </div>
      <h3><Link className="project-title-link" href={`/projects/${project.slug}`} data-project-transition scroll={false}><SharedProjectElement as="span" slug={project.slug} scope="home" element="title">{project.name}</SharedProjectElement><Icon name="arrow-up-right" /></Link></h3>
      {project.tagline ? <p className="project-description">{project.tagline}</p> : null}
      {project.statusDetail ? <p className="project-status-detail">{project.statusDetail}</p> : null}
      {project.stack?.length ? <ul className="stack-list" aria-label={homeCopy.projects.stackLabel}>{project.stack.slice(0, lead ? 6 : 4).map((tool) => <li key={tool}>{tool}</li>)}</ul> : null}
      {project.repoUrl || liveLinks.length ? (
        <div className="project-card-actions">
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-action-link"
              aria-label={`Source code for ${project.name} on GitHub (opens in new tab)`}
            >
              <Icon name="github" />
              <span>Source</span>
            </a>
          ) : null}
          {liveLinks.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="project-action-link project-action-live"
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
        </div>
      ) : null}
    </div>
  </SharedProjectElement>;
}
