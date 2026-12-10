"use client";

import Link from "next/link";
import { memo, type CSSProperties } from "react";
import { motion } from "framer-motion";
import { readMotionBezier, readMotionMilliseconds } from "@/components/motion/motion-tokens";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { SharedProjectElement, sharedProjectLayoutId, useSharedProjectTransitionEnabled } from "@/components/motion/shared-project-element";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { getPrimaryDesktopMedia, getProjectLiveLinks } from "@/lib/project-media";
import { Icon } from "@/components/icon";
import styles from "./project-catalog.module.css";

export const CatalogCard = memo(function CatalogCard({ project, accentStyle, onExpand, priority = false }: { project: Project; accentStyle?: CSSProperties; onExpand?: (project: Project, trigger: HTMLButtonElement) => void; priority?: boolean }) {
  const shared = useSharedProjectTransitionEnabled();
  const isExploration = project.status === "concept" || project.status === "prototype";
  const isReview = project.visibility === "review" || project.verification === "unverified";
  const primaryMedia = getPrimaryDesktopMedia(project);
  const liveLinks = getProjectLiveLinks(project);
  const hasMultipleLiveLinks = liveLinks.length > 1;
  const cardContent = <>
    {primaryMedia ? (
      <div className={styles.cardThumb}>
        <ProjectMediaThumb
          media={primaryMedia}
          sizes="(max-width: 767px) calc(100vw - 48px), 460px"
          priority={priority}
          className={styles.cardThumbImg}
        />
      </div>
    ) : null}
    <div className={styles.cardMeta}>
      {!primaryMedia ? (
        <SharedProjectElement slug={project.slug} scope="catalog" element="shape" className={styles.cardShape} ariaHidden>
          <MorphingShape className={styles.cardShapeInner} shape="roundedSquare" viewShape="scalloped" hoverShape="circle" focusShape="blob" morphOnView>
            <Icon name="spark" />
          </MorphingShape>
        </SharedProjectElement>
      ) : null}
      {project.category || project.clientProject ? (
        <span className={styles.category}>
          {project.category}
          {project.clientProject ? (project.category ? ` · ${projectCatalogCopy.clientProjectNote}` : projectCatalogCopy.clientProjectNote) : null}
        </span>
      ) : null}
      {project.status ? <span className={`${styles.status} ${isExploration ? styles.explorationStatus : ""}`}><span aria-hidden="true" />{projectCatalogCopy.statusLabels[project.status]}</span> : null}
    </div>
    <h3 className={styles.cardTitle}>{project.visibility === "public" ? <Link href={`/projects/${project.slug}`} data-project-transition scroll={false}><SharedProjectElement as="span" slug={project.slug} scope="catalog" element="title">{project.name}</SharedProjectElement><Icon name="arrow-up-right" /></Link> : project.name}</h3>
    {isReview ? <p className={styles.review}>{projectCatalogCopy.reviewLabel}</p> : null}
    {project.tagline ? <p className={styles.tagline}>{project.tagline}</p> : null}
    {project.statusDetail ? <p className={styles.statusDetail}>{project.statusDetail}</p> : null}
    {isExploration ? <p className={styles.ideaNote}>{project.status === "concept" ? projectCatalogCopy.conceptNote : projectCatalogCopy.prototypeNote}</p> : null}
    {project.stack?.length ? <ul className={styles.stack} aria-label={projectCatalogCopy.stackLabel}>{project.stack.map((item) => <li key={item}>{item}</li>)}</ul> : null}
    {project.repoUrl || liveLinks.length || onExpand ? <div className={styles.cardLinks}>
      {onExpand ? <button type="button" onClick={(event) => onExpand(project, event.currentTarget)} className={styles.cardExpandButton} aria-label={`Quick preview of ${project.name}`} aria-haspopup="dialog"><Icon name="spark" /><span>Quick preview</span></button> : null}
      {project.repoUrl ? <a href={project.repoUrl} target="_blank" rel="noopener noreferrer"><Icon name="github" />{projectCatalogCopy.repoLabel}<Icon name="arrow-up-right" /></a> : null}
      {liveLinks.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            hasMultipleLiveLinks
              ? `${projectCatalogCopy.liveLabel}: ${link.label} (opens in new tab)`
              : `${projectCatalogCopy.liveLabel} for ${project.name} (opens in new tab)`
          }
        >
          {hasMultipleLiveLinks ? link.label : projectCatalogCopy.liveLabel}
          <Icon name="arrow-up-right" />
        </a>
      ))}
    </div> : null}
  </>;
  const className = `${styles.card}${isExploration ? ` ${styles.ideaCard}` : ""}`;
  if (!shared) {
    return <article className={className} style={accentStyle} data-project-accent={accentStyle ? "true" : undefined} data-project-slug={project.slug}>{cardContent}</article>;
  }
  const layoutDuration = readMotionMilliseconds("--motion-duration-card", 400) / 1000;
  const layoutEasing = readMotionBezier("--motion-project-spatial-easing", [0.38, 1.21, 0.22, 1]);
  return <motion.article layout="position" layoutId={sharedProjectLayoutId("catalog", project.slug, "container", true)} transition={{ layout: { duration: layoutDuration, ease: layoutEasing } }} className={className} style={accentStyle} data-project-accent={accentStyle ? "true" : undefined} data-project-slug={project.slug}>{cardContent}</motion.article>;
});
