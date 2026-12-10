"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProjectMedia } from "@/content/types";
import { projectCatalogCopy, projectDetailCopy } from "@/content/projects";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { Icon } from "@/components/icon";

function getDisplayGroups(media: readonly ProjectMedia[]) {
  const groups: Array<{ key: string; label: string | null; items: Array<{ item: ProjectMedia; imageIndex: number }> }> = [];
  let runningImageIndex = 0;

  for (const item of media) {
    if (item.kind !== "image") continue;
    const imageIndex = runningImageIndex++;
    const label = item.label ?? null;
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && label && lastGroup.label === label) {
      lastGroup.items.push({ item, imageIndex });
    } else {
      groups.push({ key: `${item.src}-${imageIndex}`, label, items: [{ item, imageIndex }] });
    }
  }

  return groups;
}

export function ProjectDetailGallery({
  projectName,
  media,
  clientProject = false,
}: {
  projectName: string;
  media: readonly ProjectMedia[];
  clientProject?: boolean | null;
}) {
  const imageItems = media.filter((item) => item.kind === "image");
  const videoItems = media.filter((item) => item.kind === "video");
  const groups = getDisplayGroups(media);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    setActiveIndex(null);
    const trigger = triggerRef.current;
    if (trigger?.isConnected) {
      window.requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
    }
  }, []);

  const showPrevious = useCallback(() => {
    if (imageItems.length <= 1) return;
    setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + imageItems.length) % imageItems.length));
  }, [imageItems.length]);

  const showNext = useCallback(() => {
    if (imageItems.length <= 1) return;
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % imageItems.length));
  }, [imageItems.length]);

  const openLightbox = useCallback((index: number, button: HTMLButtonElement) => {
    triggerRef.current = button;
    setActiveIndex(index);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeIndex !== null) {
      if (!dialog.open) dialog.showModal();
      const closeBtn = dialog.querySelector<HTMLButtonElement>("[data-lightbox-close]");
      closeBtn?.focus({ preventScroll: true });
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    if (dialog.open) dialog.close();
    return undefined;
  }, [activeIndex]);

  const activeItem = activeIndex !== null ? imageItems[activeIndex] ?? null : null;

  return (
    <div className="detail-media">
      {groups.map((group) => {
        const hasDesktop = group.items.some(({ item }) => (item.viewport ?? "desktop") !== "mobile");
        const hasMobile = group.items.some(({ item }) => item.viewport === "mobile");
        const isPair = hasDesktop && hasMobile;
        const showGroupHeader = (groups.length > 1 && Boolean(group.label)) || Boolean(clientProject);

        return (
          <div key={group.key} className="detail-media-block">
            {showGroupHeader ? (
              <div className="detail-media-group-header">
                {group.label ? <h3>{group.label}</h3> : null}
                {clientProject ? (
                  <span className="detail-client-chip">{projectCatalogCopy.clientProjectNote}</span>
                ) : null}
              </div>
            ) : null}
            <div className={`detail-media-group${isPair ? " detail-media-pair" : ""}`}>
              {group.items.map(({ item, imageIndex }) => {
                const isMobile = item.viewport === "mobile";
                const frameLabel = `${isMobile ? "Mobile" : "Desktop"}${!showGroupHeader && item.label && item.label !== projectName ? ` · ${item.label}` : ""}`;
                const uniqueCaption =
                  item.caption && !item.caption.startsWith(projectCatalogCopy.clientProjectNote)
                    ? item.caption
                    : null;

                return (
                  <figure
                    key={`${item.src}-${imageIndex}`}
                    className={isMobile ? "detail-frame-mobile-wrap" : "detail-frame-desktop-wrap"}
                  >
                    <button
                      type="button"
                      className={`detail-media-trigger ${isMobile ? "detail-device-phone" : "detail-device-browser"}`}
                      onClick={(event) => openLightbox(imageIndex, event.currentTarget)}
                      aria-label={`${frameLabel}, open full-size screenshot`}
                    >
                      {isMobile ? (
                        <span className="detail-phone-bezel" aria-hidden="true">
                          <span className="detail-phone-speaker" />
                        </span>
                      ) : (
                        <span className="detail-browser-bar" aria-hidden="true">
                          <span className="detail-frame-pill">{frameLabel}</span>
                          <span className="detail-frame-expand">
                            <Icon name="arrow-up-right" />
                          </span>
                        </span>
                      )}
                      <span className="detail-media-viewport">
                        <ProjectMediaThumb
                          media={item}
                          sizes={
                            isMobile
                              ? "(max-width: 599px) 260px, 290px"
                              : "(max-width: 599px) calc(100vw - 32px), (max-width: 1023px) calc(100vw - 64px), 860px"
                          }
                          className={isMobile ? "detail-phone-img" : "detail-browser-img"}
                        />
                      </span>
                    </button>
                    {uniqueCaption ? <figcaption>{uniqueCaption}</figcaption> : null}
                  </figure>
                );
              })}
            </div>
          </div>
        );
      })}

      {videoItems.map((item, index) => (
        <figure key={`${item.src}-video-${index}`}>
          <video controls preload="metadata" aria-label={item.alt || undefined}>
            <source src={item.src} />
            <a href={item.src}>{projectDetailCopy.videoFallback}</a>
          </video>
          {item.alt ? <figcaption>{item.alt}</figcaption> : null}
        </figure>
      ))}

      <dialog
        ref={dialogRef}
        className="detail-lightbox"
        aria-modal="true"
        aria-labelledby="detail-lightbox-title"
        aria-describedby="detail-lightbox-caption"
        data-lenis-prevent="true"
        onCancel={(event) => {
          event.preventDefault();
          closeLightbox();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeLightbox();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            showPrevious();
            return;
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            showNext();
            return;
          }
          if (event.key === "Tab") {
            const focusables = Array.from(
              event.currentTarget.querySelectorAll<HTMLElement>(
                'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
              ),
            );
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (event.shiftKey && event.target === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && event.target === last) {
              event.preventDefault();
              first.focus();
            }
          }
        }}
        onTouchStart={(event) => {
          const touch = event.changedTouches[0];
          if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(event) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          const touch = event.changedTouches[0];
          if (!start || !touch || imageItems.length <= 1) return;
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0) showNext();
            else showPrevious();
          }
        }}
      >
        {activeItem ? (
          <div className="detail-lightbox-surface">
            <header className="detail-lightbox-header">
              <div className="detail-lightbox-heading">
                <p id="detail-lightbox-title" className="detail-lightbox-title">
                  {activeItem.label ?? projectName}
                </p>
                <p className="detail-lightbox-counter" aria-live="polite">
                  {activeItem.viewport === "mobile" ? "Mobile view" : "Desktop view"}
                  {imageItems.length > 1 ? ` · ${(activeIndex ?? 0) + 1} of ${imageItems.length}` : ""}
                </p>
              </div>
              <button
                type="button"
                data-lightbox-close
                className="detail-lightbox-btn"
                onClick={closeLightbox}
                aria-label="Close image preview"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </header>

            <div className="detail-lightbox-stage">
              <Image
                src={activeItem.src}
                alt={activeItem.alt}
                width={activeItem.width ?? 1440}
                height={activeItem.height ?? 900}
                unoptimized
                className={
                  activeItem.viewport === "mobile"
                    ? "detail-lightbox-img detail-lightbox-img--mobile"
                    : "detail-lightbox-img"
                }
              />
            </div>

            <footer className="detail-lightbox-footer">
              <p id="detail-lightbox-caption" className="detail-lightbox-caption">
                {activeItem.caption
                  ? `${activeItem.caption} — ${activeItem.alt}`
                  : activeItem.alt}
              </p>
              {imageItems.length > 1 ? (
                <div className="detail-lightbox-nav">
                  <button
                    type="button"
                    className="detail-lightbox-nav-btn"
                    onClick={showPrevious}
                    aria-label="Previous screenshot"
                  >
                    <Icon name="arrow-right" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    className="detail-lightbox-nav-btn"
                    onClick={showNext}
                    aria-label="Next screenshot"
                  >
                    <span>Next</span>
                    <Icon name="arrow-right" />
                  </button>
                </div>
              ) : null}
            </footer>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
