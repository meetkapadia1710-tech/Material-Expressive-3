"use client";

import { memo, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { homeCopy } from "@/content/profile";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { mountCarousel, type Carousel } from "@/lib/carousel";
import { nameWidth, splitName } from "@/lib/name-lines";
import { projectForm, projectIcon } from "@/lib/project-identity";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import { projectPart } from "@/lib/shared-project";
import { Icon } from "../icon";
import { MaterialForm } from "../motion/material-form";
import { playMotion } from "../motion/motion-tokens";
import { useTurningForms } from "../motion/use-turning-forms";
import { ProjectMediaThumb } from "../projects/project-media-thumb";
import { ProjectName } from "../projects/project-name";
import { IconButton } from "../ui/icon-button";

/** How high a name may get, in widths of its room: in a wide poster, and on a phone. */
const LOW = 0.21;
const HIGH = 0.4;
const nameLook = { name: "carousel-name", letters: "carousel-letters", other: "carousel-other", low: "carousel-low", high: "carousel-high" };

// A picture is higher than what can be seen of it, and wider than that.
const mediaSizes = "(width < 720px) 430px, (width < 1160px) 620px, 760px";
const copy = homeCopy.projects;

/**
 * A selected project. In front it is a poster like in the catalog (project-poster.tsx), beside it a strip with its
 * name. The form is one and the same: it grows out of the foot of the strip, and the picture comes up in it.
 */
const ProjectItem = memo(function ProjectItem({ project, place }: { project: Project; place: string }) {
  const media = getPrimaryDesktopMedia(project);
  const { form, change } = projectForm(project);
  const { main } = splitName(project.name);
  return (
    <article className="carousel-window" data-carousel-part="window" data-project-accent={project.slug}>
      <div className="project-card carousel-card" data-carousel-part="card" data-turns data-poster {...projectPart(project.slug, "panel")}>
        <div className="carousel-words">
          <div className="carousel-top">
            <p className="carousel-kind">{[project.category, project.clientProject ? projectCatalogCopy.clientProjectNote : null].filter(Boolean).join(" · ")}</p>
            <span className="carousel-place" aria-hidden="true">{place}</span>
          </div>
          <h3><Link className="project-title-link carousel-link" href={`/projects/${project.slug}`} scroll={false}><span {...projectPart(project.slug, "title")}><ProjectName name={project.name} low={LOW} high={HIGH} look={nameLook} /></span></Link></h3>
          {project.tagline ? <p className="carousel-tagline">{project.tagline}</p> : null}
          <span className="button button--medium carousel-open" aria-hidden="true">{projectCatalogCopy.posterLabel}<Icon name="arrow-right" /></span>
        </div>
        {/* Each has a box that ends at the edge of the poster: on the way to the page nothing around them cuts them off. */}
        <span className="carousel-cut" data-cuts aria-hidden="true" {...projectPart(project.slug, "shape")}>
          <MaterialForm className="carousel-form" data-carousel-part="form" name={form} change={change}><Icon name={projectIcon(project)} filled /></MaterialForm>
        </span>
        {media ? <span className="carousel-cut" data-carousel-part="shown" data-cuts {...projectPart(project.slug, "picture")}>
          <MaterialForm className="carousel-photo" data-carousel-part="photo" name={form} change={change}><ProjectMediaThumb media={media} sizes={mediaSizes} className="project-thumb-img" /></MaterialForm>
        </span> : null}
        <span className="carousel-strip" data-carousel-part="strip" style={{ "--letters-wide": nameWidth(main).toFixed(2) } as CSSProperties} aria-hidden="true">{main}</span>
        <span data-light />
      </div>
    </article>
  );
});

interface ProjectCarouselProps {
  projects: readonly Project[];
  /** What they were chosen by. Another filter starts at its first project. */
  filter: string;
}

/** The selected projects as an M3 carousel: the one in front is a poster, the next ones wait beside it as strips. */
export function ProjectCarousel({ projects, filter }: ProjectCarouselProps) {
  const list = useRef<HTMLUListElement>(null);
  const carousel = useRef<Carousel>(null);
  const [current, setCurrent] = useState(0);
  const [usesButtons, setUsesButtons] = useState(false);
  const atEnd = current >= projects.length - 1;
  const go = (step: number) => {
    carousel.current?.show(current + step);
    setUsesButtons(true);
  };

  useTurningForms(list);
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
    <div className="carousel" data-reveal>
      <ul ref={list} id="project-carousel" className="carousel-list" data-carousel data-scroll-region data-count={Math.min(4, projects.length)} data-lenis-prevent-horizontal aria-label={copy.listLabel}>
        {/* lib/carousel.ts moves the mark for what is in front. */}
        {projects.map((project, index) => <li key={project.slug} className="carousel-slot" data-front={index ? undefined : ""}><ProjectItem project={project} place={`${index + 1} / ${projects.length}`} /></li>)}
      </ul>
      {/* The row stays without its buttons, so that the page keeps its height. */}
      <div className="carousel-actions m3-group">
        {projects.length > 1 ? <>
          <IconButton className="carousel-back" icon="arrow-right" size="medium" variant={atEnd ? "filled" : "tonal"} wide={atEnd} aria-label={copy.previousLabel} data-tooltip={copy.previousLabel} aria-controls="project-carousel" aria-disabled={!current || undefined} onClick={() => go(-1)} />
          <IconButton icon="arrow-right" size="medium" variant={atEnd ? "tonal" : "filled"} wide={!atEnd} aria-label={copy.nextLabel} data-tooltip={copy.nextLabel} aria-controls="project-carousel" aria-disabled={atEnd || undefined} onClick={() => go(1)} />
        </> : null}
      </div>
      {/* The buttons keep the focus, so this tells what they brought to the front. */}
      <p className="sr-only" role="status">{usesButtons && projects[current] ? copy.position(projects[current].name, current + 1, projects.length) : null}</p>
    </div>
  );
}
