"use client";

import React, { useLayoutEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { projectAccentStyle } from "@/lib/project-accent";
import { getPrimaryDesktopMedia, getProjectLiveLinks } from "@/lib/project-media";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";

export interface ExpandableProjectModalProps {
  project: Project | null;
  trigger: HTMLButtonElement | null;
  onClose: () => void;
}

export function ExpandableProjectModal({
  project,
  trigger,
  onClose,
}: ExpandableProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstActionRef = useRef<HTMLButtonElement>(null);
  const lastActionRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!project || !dialog) return;
    triggerRef.current = trigger;
    if (!dialog.open) dialog.showModal();
    firstActionRef.current?.focus({ preventScroll: true });
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = originalOverflow; };
  }, [project, trigger]);

  function finishClosing() {
    if (project || !dialogRef.current?.open) return;
    dialogRef.current.close();
    if (triggerRef.current?.isConnected) triggerRef.current.focus({ preventScroll: true });
  }

  const accentStyle = project ? projectAccentStyle(project.accentSeed) : undefined;
  const primaryMedia = project ? getPrimaryDesktopMedia(project) : null;
  const liveLinks = project ? getProjectLiveLinks(project) : [];
  const hasMultipleLiveLinks = liveLinks.length > 1;
  const isExploration =
    project?.status === "concept" || project?.status === "prototype";

  return (
    <dialog
      ref={dialogRef}
      className="expandable-dialog-wrapper"
      aria-labelledby="project-preview-title"
      data-lenis-prevent="true"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const boundary = event.shiftKey ? firstActionRef.current : lastActionRef.current;
        if (event.target !== boundary) return;
        event.preventDefault();
        const next = event.shiftKey ? lastActionRef.current : firstActionRef.current;
        next?.focus();
      }}
    >
      <AnimatePresence onExitComplete={finishClosing}>
        {project ? (
          <React.Fragment key={project.slug}>
            <motion.div
              key="expandable-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.25 }}
              className="expandable-backdrop"
              aria-hidden="true"
            />

            <motion.div
              key={`expandable-dialog-${project.slug}`}
              layoutId={
                shouldReduceMotion ? undefined : `project-card-${project.slug}`
              }
              className="expandable-dialog"
              style={accentStyle as CSSProperties}
              data-project-accent={accentStyle ? "true" : undefined}
              data-project-slug={project.slug}
              data-lenis-prevent="true"
              onWheel={(e) => {
                e.stopPropagation();
              }}
              initial={
                shouldReduceMotion
                  ? { opacity: 0, scale: 0.98 }
                  : { opacity: 0, scale: 0.94, y: 18 }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 1, scale: 1, y: 0 }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0, scale: 0.98 }
                  : { opacity: 0, scale: 0.94, y: 14 }
              }
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.38,
                ease: [0.38, 1.21, 0.22, 1], // Material 3 Expressive spatial spring
              }}
            >
              <div className="expandable-dialog-art">
                <div className="expandable-art-badge">
                  <span className="expandable-order">
                    {String(project.order).padStart(2, "0")}
                  </span>
                  <div className="expandable-shape-frame">
                    <MorphingShape
                      className="expandable-symbol-shape"
                      shape="roundedSquare"
                      viewShape="scalloped"
                      hoverShape="blob"
                      focusShape="circle"
                      pressShape="blob"
                      morphOnView
                    >
                      <Icon name="spark" />
                    </MorphingShape>
                  </div>
                </div>

                <div className="expandable-art-meta">
                  {project.category ? (
                    <span className="expandable-category-pill">
                      {project.category}
                      {project.clientProject ? ` · ${projectCatalogCopy.clientProjectNote}` : null}
                    </span>
                  ) : project.clientProject ? (
                    <span className="expandable-category-pill">
                      {projectCatalogCopy.clientProjectNote}
                    </span>
                  ) : null}
                  {project.status ? (
                    <span
                      className={`expandable-status-pill ${
                        isExploration ? "expandable-exploration-status" : ""
                      }`}
                    >
                      <span aria-hidden="true" />
                      {projectCatalogCopy.statusLabels[project.status]}
                    </span>
                  ) : null}
                </div>

                <button
                  ref={firstActionRef}
                  type="button"
                  className="expandable-dialog-close"
                  onClick={onClose}
                  aria-label="Close project preview"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="expandable-dialog-body">
                <div>
                  <h2
                    id="project-preview-title"
                    className="expandable-title"
                  >
                    {project.name}
                  </h2>
                  {project.tagline ? (
                    <p className="expandable-tagline">{project.tagline}</p>
                  ) : null}
                </div>

                {primaryMedia ? (
                  <div className="expandable-media-frame">
                    <ProjectMediaThumb
                      media={primaryMedia}
                      sizes="(max-width: 720px) calc(100vw - 40px), 760px"
                      className="expandable-media-img"
                    />
                  </div>
                ) : null}

                {project.problem ? (
                  <div className="expandable-section">
                    <h3>Problem & Vision</h3>
                    <p>{project.problem}</p>
                  </div>
                ) : null}

                {project.statusDetail ? (
                  <div className="expandable-section">
                    <h3>Current Status</h3>
                    <p>{project.statusDetail}</p>
                  </div>
                ) : isExploration ? (
                  <div className="expandable-section">
                    <h3>Exploration Note</h3>
                    <p>
                      {project.status === "concept"
                        ? projectCatalogCopy.conceptNote
                        : projectCatalogCopy.prototypeNote}
                    </p>
                  </div>
                ) : null}

                {project.stack?.length ? (
                  <div className="expandable-section">
                    <h3>Technologies & Tools</h3>
                    <ul
                      className="expandable-stack"
                      aria-label={projectCatalogCopy.stackLabel}
                    >
                      {project.stack.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {project.features?.length ? (
                  <div className="expandable-section">
                    <h3>Key Highlights</h3>
                    <ul className="expandable-features">
                      {project.features.map((feat, idx) => (
                        <li key={idx}>
                          <Icon name="arrow-up-right" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="expandable-actions">
                  {project.visibility === "public" ? (
                    <Link
                      href={`/projects/${project.slug}`}
                      className="button button-primary"
                      onClick={onClose}
                    >
                      <span>Explore Full Project</span>
                      <Icon name="arrow-right" />
                    </Link>
                  ) : null}

                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button button-secondary"
                    >
                      <Icon name="github" />
                      <span>{projectCatalogCopy.repoLabel}</span>
                      <Icon name="arrow-up-right" />
                    </a>
                  ) : null}

                  {liveLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button button-secondary"
                      aria-label={
                        hasMultipleLiveLinks
                          ? `${projectCatalogCopy.liveLabel}: ${link.label} (opens in new tab)`
                          : `${projectCatalogCopy.liveLabel} for ${project.name} (opens in new tab)`
                      }
                    >
                      <span>{hasMultipleLiveLinks ? link.label : projectCatalogCopy.liveLabel}</span>
                      <Icon name="arrow-up-right" />
                    </a>
                  ))}

                  <button
                    ref={lastActionRef}
                    type="button"
                    className="button button-secondary expandable-dismiss"
                    onClick={onClose}
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </motion.div>
          </React.Fragment>
        ) : null}
      </AnimatePresence>
    </dialog>
  );
}

export function CloseIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

