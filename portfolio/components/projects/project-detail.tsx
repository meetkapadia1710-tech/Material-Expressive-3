import Link from "next/link";
import type { ReactNode } from "react";
import type { Project } from "@/content/types";
import { projectDetailCopy as copy } from "@/content/projects";
import { siteCopy } from "@/content/profile";
import { getProjectDetailContent } from "@/lib/project-detail";
import { projectAccentStyle } from "@/lib/project-accent";
import { featureIcon } from "@/lib/project-feature-icons";
import { projectIcon, projectShape } from "@/lib/project-identity";
import { Icon } from "@/components/icon";
import { SharedProjectElement } from "@/components/motion/shared-project-element";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { ProjectPicture, ProjectPictures } from "@/components/projects/project-pictures";
import { ProjectStatus } from "@/components/projects/project-status";
import { SectionNav } from "@/components/ui/section-nav";
import styles from "./project-detail.module.css";

function DetailSection({ id, title, className = "", children }: { id: string; title: string; className?: string; children: ReactNode }) {
  return <section className={`${styles.section} ${className}`.trim()} id={id} aria-labelledby={`${id}-heading`}><h2 id={`${id}-heading`}>{title}</h2>{children}</section>;
}

function Neighbor({ project, rel }: { project: Project; rel: "prev" | "next" }) {
  return (
    <Link className={`${styles.neighbor} m3-state headerArt`} href={`/projects/${project.slug}`} rel={rel} prefetch data-whole>
      <span className={styles.direction}><Icon name="arrow-right" />{rel === "prev" ? copy.previous : copy.next}</span>
      <span className={styles.neighborName}>{project.name}</span>
      <MorphingShape className={styles.neighborShape} shape={projectShape(project)} hoverShape="blob" focusShape="circle"><Icon name={projectIcon(project)} /></MorphingShape>
      <span data-whole-end hidden />
    </Link>
  );
}

export function ProjectDetail({ project, previous, next }: { project: Project; previous: Project | null; next: Project | null }) {
  const content = getProjectDetailContent(project);
  const { hero, gallery, sections } = content;
  const note = content.status === "concept" ? copy.conceptNote : content.status === "prototype" ? copy.prototypeNote : null;
  const statusText = [content.statusDetail, note, project.verification === "unverified" ? copy.unverified : null].filter(Boolean).join(" ");
  const category = [project.category?.trim(), content.clientProject ? copy.clientProjectNote : null].filter(Boolean).join(" · ");
  const accentStyle = projectAccentStyle(project.accentSeed);
  const hasActions = Boolean(content.liveLinks.length || content.repoUrl);
  const hasFacts = Boolean(content.status || statusText || hasActions || content.role || content.stack.length);
  const shapeName = projectShape(project);
  const shape = <MorphingShape className={styles.shape} shape={shapeName} hoverShape={shapeName === "clover" ? "cookie" : "clover"}><Icon name={projectIcon(project)} /></MorphingShape>;

  return (
    <article className={`page-width ${styles.page}`} style={accentStyle} data-project-accent={accentStyle ? "true" : undefined}>
      <Link className="button button-text button--small m3-state" href="/projects" prefetch><Icon name="arrow-right" className={styles.backArrow} />{siteCopy.backToProjects}</Link>
      <ProjectPictures projectName={project.name} images={content.media.filter((item) => item.kind === "image")}>
        <header className={styles.header}>
          {category ? <p>{category}</p> : null}
          <h1><SharedProjectElement as="span" slug={project.slug} scope="detail" element="title">{project.name}</SharedProjectElement></h1>
        </header>

        <div className={styles.opening}>
          <SharedProjectElement slug={project.slug} scope="detail" element="container" className={`${styles.hero} headerArt`}>
            {hero ? <>
              <span className={styles.heroShape} aria-hidden="true">{shape}</span>
              <ProjectPicture className={styles.heroPicture} media={hero} label={`${project.name}, ${(hero.viewport === "mobile" ? copy.mobile : copy.desktop).toLowerCase()}`} sizes="(width < 840px) calc(100vw - 64px), 720px" priority />
            </> : (
              <SharedProjectElement slug={project.slug} scope="detail" element="shape" className={styles.heroOnlyShape} ariaHidden>{shape}</SharedProjectElement>
            )}
          </SharedProjectElement>

          {hasFacts ? <div className={styles.facts}>
            {content.status || statusText ? <div id="project-status" className={styles.status}>
              {content.status ? <ProjectStatus status={content.status} /> : null}
              {statusText ? <p>{statusText}</p> : null}
            </div> : null}
            {hasActions ? <div id="project-links" className={styles.actions} role="group" aria-label={copy.links} data-whole>
              {content.liveLinks.map((link) => (
                <a key={link.url} className="button button-primary button--medium m3-state" href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${content.liveLinks.length > 1 ? link.label : copy.demo} (opens in new tab)`}>
                  <Icon name="arrow-up-right" />{content.liveLinks.length > 1 ? link.label : copy.demo}
                </a>
              ))}
              {content.repoUrl ? <a className={`button ${content.liveLinks.length ? "button-secondary" : "button-primary"} button--medium m3-state`} href={content.repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${copy.repo} (opens in new tab)`}><Icon name="github" />{copy.repo}</a> : null}
              <span data-whole-end hidden />
            </div> : null}
            {content.role ? <section id="project-role" aria-labelledby="project-role-heading"><h2 id="project-role-heading">{copy.role}</h2><p>{content.role}</p></section> : null}
            {content.stack.length ? <section id="project-stack" aria-labelledby="project-stack-heading"><h2 id="project-stack-heading">{copy.stack}</h2><ul className={styles.stack}>{content.stack.map((tool) => <li key={tool} className="m3-tag m3-tag--outline">{tool}</li>)}</ul></section> : null}
          </div> : null}
        </div>

        {sections.length ? <div className={styles.layout}>
          {sections.length > 1 ? <aside className={`detail-aside ${styles.aside}`}><SectionNav variant="side" sections={sections} label={copy.sectionNavigation} /></aside> : null}
          <div className={styles.content}>
            {content.overview ? <DetailSection id="project-overview" title={copy.overview} className={styles.overview}><p>{content.overview}</p></DetailSection> : null}
            {content.problem ? <DetailSection id="project-problem" title={copy.problem} className={styles.panel}><p>{content.problem}</p></DetailSection> : null}
            {content.features.length ? <DetailSection id="project-features" title={copy.features}>
              <ul className={`m3-list ${styles.features}`}>
                {content.features.map((feature, index) => <li key={feature} className="m3-list-item"><span className={styles.featureIcon} aria-hidden="true"><Icon name={featureIcon(project, index)} /></span><span className="m3-list-text">{feature}</span></li>)}
              </ul>
            </DetailSection> : null}
            {content.benchmark ? <DetailSection id="project-benchmark" title={copy.benchmark}>
              <p>{content.benchmark.methodology}</p>
              <dl className={`m3-list ${styles.findings}`}>
                {content.benchmark.findings.map(({ workload, result }) => <div key={workload} className="m3-list-item"><dt>{workload}</dt><dd>{result}</dd></div>)}
              </dl>
              <p>{content.benchmark.limitations}</p>
            </DetailSection> : null}
            {gallery.length ? <DetailSection id="project-media" title={copy.media}><ProjectGallery media={gallery} /></DetailSection> : null}
            {content.challenges || content.lessons ? <DetailSection id="project-reflection" title={content.reflectionTitle} className={styles.panel}>
              {content.challenges ? <>{content.lessons ? <h3>{copy.challenges}</h3> : null}<p>{content.challenges}</p></> : null}
              {content.lessons ? <>{content.challenges ? <h3>{copy.lessons}</h3> : null}<p>{content.lessons}</p></> : null}
            </DetailSection> : null}
          </div>
        </div> : null}
      </ProjectPictures>

      {previous || next ? <nav className={styles.neighbors} aria-label={copy.projectNavigation}>
        {previous ? <Neighbor project={previous} rel="prev" /> : null}
        {next ? <Neighbor project={next} rel="next" /> : null}
      </nav> : null}
    </article>
  );
}
