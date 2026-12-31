import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Project } from "@/content/types";
import { projectDetailCopy as copy } from "@/content/projects";
import { getProjectDetailContent } from "@/lib/project-detail";
import { featureForm, featureIcon } from "@/lib/project-feature-icons";
import { projectForm } from "@/lib/project-identity";
import { STORY_FORMS } from "@/lib/project-story";
import { Icon } from "@/components/icon";
import { FormOutlines, MaterialForm } from "@/components/motion/material-form";
import { TurningForms } from "@/components/motion/turning-forms";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { ProjectPictures } from "@/components/projects/project-pictures";
import { NextProject, ProjectStage } from "@/components/projects/project-stage";
import { ProjectStory } from "@/components/projects/project-story";
import { ProjectToolbar, type ProjectAction } from "@/components/projects/project-toolbar";
import { SectionNav } from "@/components/ui/section-nav";
import styles from "./project-detail.module.css";

function DetailSection({ id, title, style, children }: { id: string; title: string; style?: CSSProperties; children: ReactNode }) {
  return <section className={styles.section} style={style} data-later="once" id={id} aria-labelledby={`${id}-heading`}><h2 id={`${id}-heading`}>{title}</h2>{children}</section>;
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
  const images = content.media.filter((item) => item.kind === "image");
  const tall = gallery.filter(({ viewport }) => viewport === "mobile").length;
  /** The page ends with one large project, and the last page with the one before it. */
  const last = next ?? previous;

  return (
    <article className={`page-width ${styles.page}`} data-project-accent={project.slug}>
      <FormOutlines names={[projectForm(project).form, ...Object.values(STORY_FORMS), ...content.features.map((_, index) => featureForm(index)), ...(last ? [projectForm(last).form] : [])]} size={1600} />
      <ProjectPictures projectName={project.name} images={images}>
        <ProjectStage project={project} content={content} />

        {sections.length > 1 ? <div className={styles.contents}><SectionNav progress sections={sections} label={copy.sectionNavigation} /></div> : null}
        <ProjectStory project={project} content={content} />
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
