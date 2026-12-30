import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Project } from "@/content/types";
import { projectDetailCopy as copy } from "@/content/projects";
import { getProjectDetailContent } from "@/lib/project-detail";
import { featureForm, featureIcon } from "@/lib/project-feature-icons";
import { projectForm } from "@/lib/project-identity";
import { Icon } from "@/components/icon";
import { FormOutlines, MaterialForm } from "@/components/motion/material-form";
import { TurningForms } from "@/components/motion/turning-forms";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { ProjectPictures } from "@/components/projects/project-pictures";
import { NextProject, ProjectStage } from "@/components/projects/project-stage";
import { ProjectStatus } from "@/components/projects/project-status";
import { ProjectToolbar, type ProjectAction } from "@/components/projects/project-toolbar";
import { SectionNav } from "@/components/ui/section-nav";
import styles from "./project-detail.module.css";

function DetailSection({ id, title, className = "", style, children }: { id: string; title: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  return <section className={`${styles.section} ${className}`.trim()} style={style} data-later="once" id={id} aria-labelledby={`${id}-heading`}><h2 id={`${id}-heading`}>{title}</h2>{children}</section>;
}

/** Several sites need their names, so then it leads to the buttons that have them. */
function mainAction({ liveLinks, repoUrl }: ReturnType<typeof getProjectDetailContent>): ProjectAction | null {
  if (liveLinks.length > 1) return { href: "#project-links", label: copy.links, icon: "link" };
  if (liveLinks.length) return { href: liveLinks[0].url, label: copy.demo, icon: "arrow-up-right" };
  return repoUrl ? { href: repoUrl, label: copy.repo, icon: "github" } : null;
}

export function ProjectDetail({ project, previous, next }: { project: Project; previous: Project | null; next: Project | null }) {
  const content = getProjectDetailContent(project);
  const { gallery, sections } = content;
  const note = content.status === "concept" ? copy.conceptNote : content.status === "prototype" ? copy.prototypeNote : null;
  const statusText = [content.statusDetail, note].filter(Boolean).join(" ");
  const images = content.media.filter((item) => item.kind === "image");
  const tall = gallery.filter(({ viewport }) => viewport === "mobile").length;
  const hasFacts = Boolean(content.status || statusText || content.role || content.stack.length);
  /** The page ends with one large project, and the last page with the one before it. */
  const last = next ?? previous;

  return (
    <article className={`page-width ${styles.page}`} data-project-accent={project.slug}>
      <FormOutlines names={[projectForm(project).form, ...content.features.map((_, index) => featureForm(index)), ...(last ? [projectForm(last).form] : [])]} size={1600} />
      <ProjectPictures projectName={project.name} images={images}>
        <ProjectStage project={project} content={content} />

        {hasFacts ? <div className={styles.facts}>
          {content.status || statusText ? <section id="project-status" aria-labelledby="project-status-heading"><h2 id="project-status-heading">{copy.status}</h2>
            <div className={styles.status}>
              {content.status ? <ProjectStatus status={content.status} /> : null}
              {statusText ? <p>{statusText}</p> : null}
            </div>
          </section> : null}
          {content.role ? <section id="project-role" aria-labelledby="project-role-heading"><h2 id="project-role-heading">{copy.role}</h2><p>{content.role}</p></section> : null}
          {content.stack.length ? <section id="project-stack" aria-labelledby="project-stack-heading"><h2 id="project-stack-heading">{copy.stack}</h2><ul className={styles.stack}>{content.stack.map((tool) => <li key={tool} className="m3-tag m3-tag--inset">{tool}</li>)}</ul></section> : null}
        </div> : null}

        {sections.length > 1 ? <div className={styles.contents}><SectionNav progress sections={sections} label={copy.sectionNavigation} /></div> : null}
        {content.problem ? <DetailSection id="project-problem" title={copy.problem} className={styles.lead}><p>{content.problem}</p></DetailSection> : null}
        {content.features.length ? <DetailSection id="project-features" title={copy.features} style={{ "--tiles": content.features.length, "--rows": Math.ceil(content.features.length / 2) } as CSSProperties}>
          <ul className={styles.features} data-count={content.features.length % 2 ? "odd" : undefined}>
            {content.features.map((feature, index) => (
              <li key={feature} data-long={feature.length > 90 || undefined} data-reveal>
                <p>{feature}</p>
                <span aria-hidden="true"><MaterialForm name={featureForm(index)} /><Icon name={featureIcon(project, index)} filled /></span>
              </li>
            ))}
          </ul>
        </DetailSection> : null}
        {content.benchmark ? <DetailSection id="project-benchmark" title={copy.benchmark}>
          <p>{content.benchmark.methodology}</p>
          <dl className={`m3-list ${styles.findings}`}>
            {content.benchmark.findings.map(({ workload, result }) => <div key={workload} className="m3-list-item"><dt>{workload}</dt><dd>{result}</dd></div>)}
          </dl>
          <p>{content.benchmark.limitations}</p>
        </DetailSection> : null}
        {gallery.length ? <DetailSection id="project-media" title={copy.media} style={{ "--wide-pictures": gallery.length - tall, "--tall-pictures": tall } as CSSProperties}><ProjectGallery media={gallery} /></DetailSection> : null}
        {content.challenges || content.lessons ? <DetailSection id="project-reflection" title={content.reflectionTitle} className={styles.panel}>
          {content.challenges ? <>{content.lessons ? <h3>{copy.challenges}</h3> : null}<p>{content.challenges}</p></> : null}
          {content.lessons ? <>{content.challenges ? <h3>{copy.lessons}</h3> : null}<p>{content.lessons}</p></> : null}
        </DetailSection> : null}
        <ProjectToolbar picture={images[0]?.src} next={next && { slug: next.slug, name: next.name }} action={mainAction(content)} />
      </ProjectPictures>

      {last ? <TurningForms as="nav" className={styles.neighbors} data-later="once" aria-label={copy.projectNavigation}>
        <NextProject project={last} rel={next ? "next" : "prev"} />
        {next && previous ? (
          <Link className={`button button-text button--medium m3-state ${styles.previous}`} href={`/projects/${previous.slug}`} rel="prev" prefetch><Icon name="arrow-right" /><span>{copy.previous}<span className={styles.previousName}>{previous.name}</span></span></Link>
        ) : null}
      </TurningForms> : null}
    </article>
  );
}
