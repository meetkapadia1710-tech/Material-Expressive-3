"use client";

import { memo, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { homeCopy } from "@/content/profile";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { mountCarousel, type Carousel } from "@/lib/carousel";
import { projectIcon, projectShape } from "@/lib/project-identity";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import { projectPart } from "@/lib/shared-project";
import { Icon } from "../icon";
import { MorphingShape } from "../motion/morphing-shape";
import { playMotion } from "../motion/motion-tokens";
import { ProjectMediaThumb } from "../projects/project-media-thumb";
import { IconButton } from "../ui/icon-button";
import styles from "./project-carousel.module.css";

// A picture is as high as its item and wider than what can be seen of it.
const mediaSizes = "(width < 1040px) 560px, 680px";
const copy = homeCopy.projects;

const ProjectItem = memo(function ProjectItem({ project }: { project: Project }) {
  const media = getPrimaryDesktopMedia(project);
  const shape = { shape: projectShape(project), hoverShape: "blob", focusShape: "blob", pressShape: "scalloped" } as const;
  return (
    <article className={styles.window} data-carousel-part="window" data-project-accent={project.slug}>
      <div className={`project-card ${styles.card}`} data-carousel-part="card" {...projectPart(project.slug, "panel")}>
        <div className={styles.picture} data-carousel-part="picture" {...(media ? projectPart(project.slug, "picture") : {})}>
          {media ? <ProjectMediaThumb media={media} sizes={mediaSizes} className="project-thumb-img" /> : (
            <div className={styles.art} data-carousel-part="art" aria-hidden="true" {...projectPart(project.slug, "shape")}>
              <MorphingShape className="project-art-shape" {...shape}><Icon name={projectIcon(project)} /></MorphingShape>
            </div>
          )}
        </div>
        <div className={styles.words} data-carousel-part="words">
          <p className={styles.kind}>{[project.category, project.clientProject ? projectCatalogCopy.clientProjectNote : null].filter(Boolean).join(" · ")}</p>
          <h3><Link className={`project-title-link ${styles.link}`} href={`/projects/${project.slug}`} scroll={false}><span {...projectPart(project.slug, "title")}>{project.name}</span></Link></h3>
          {project.tagline ? <p className={styles.tagline}>{project.tagline}</p> : null}
          <span className={styles.open} aria-hidden="true" {...(media ? projectPart(project.slug, "shape") : {})}>
            <MorphingShape className={styles.openShape} {...shape}><Icon name="arrow-up-right" /></MorphingShape>
          </span>
        </div>
        <span data-light />
      </div>
    </article>
  );
});

interface ProjectCarouselProps {
  projects: readonly Project[];
  /** What they were chosen by. Another filter starts at its first project. */
  filter: string;
  /** How many there are on the page with all projects. */
  total: number;
}

/** The selected projects as an M3 carousel: the one in front is large, the next ones wait beside it. */
export function ProjectCarousel({ projects, filter, total }: ProjectCarouselProps) {
  const list = useRef<HTMLUListElement>(null);
  const carousel = useRef<Carousel>(null);
  const [current, setCurrent] = useState(0);
  const [usesButtons, setUsesButtons] = useState(false);
  const atEnd = current >= projects.length - 1;
  const go = (step: number) => {
    carousel.current?.show(current + step);
    setUsesButtons(true);
  };

  const shown = useRef(filter);
  useLayoutEffect(() => {
    const row = list.current!;
    if (shown.current !== filter) {
      shown.current = filter;
      row.scrollTo({ left: 0, behavior: "instant" });
      // The official way for new content in the same place. The old one is gone at once, so the page keeps its height.
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        playMotion(row, { opacity: [0, 1] }, "--m3-effects-default");
        playMotion(row, { scale: [0.92, 1] }, "--m3-spatial-default");
      }
    }
    carousel.current = mountCarousel(row, setCurrent);
    return () => carousel.current?.stop();
  }, [filter]);

  return (
    <div className={styles.frame} data-reveal>
      <ul ref={list} id="project-carousel" className={styles.list} data-carousel data-scroll-region data-count={Math.min(4, projects.length)} data-lenis-prevent-horizontal aria-label={copy.listLabel}>
        {/* lib/carousel.ts moves the mark for what is in front. */}
        {projects.map((project, index) => <li key={project.slug} className={styles.slot} data-front={index ? undefined : ""}><ProjectItem project={project} /></li>)}
      </ul>
      <div className={styles.actions}>
        {projects.length > 1 ? (
          <div className="m3-group">
            <IconButton className={styles.back} icon="arrow-right" size="medium" variant={atEnd ? "filled" : "tonal"} wide={atEnd} aria-label={copy.previousLabel} data-tooltip={copy.previousLabel} aria-controls="project-carousel" aria-disabled={!current || undefined} onClick={() => go(-1)} />
            <IconButton icon="arrow-right" size="medium" variant={atEnd ? "tonal" : "filled"} wide={!atEnd} aria-label={copy.nextLabel} data-tooltip={copy.nextLabel} aria-controls="project-carousel" aria-disabled={atEnd || undefined} onClick={() => go(1)} />
          </div>
        ) : null}
        <Link className="button button-tonal button--medium m3-state" href="/projects">{copy.allLabel(total)}</Link>
      </div>
      {/* The buttons keep the focus, so this tells what they brought to the front. */}
      <p className="sr-only" role="status">{usesButtons && projects[current] ? copy.position(projects[current].name, current + 1, projects.length) : null}</p>
    </div>
  );
}
