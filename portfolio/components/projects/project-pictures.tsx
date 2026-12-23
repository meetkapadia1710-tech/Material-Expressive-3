"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type TouchEvent } from "react";
import { Icon } from "@/components/icon";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { IconButton } from "@/components/ui/icon-button";
import { Modal, closeDialog } from "@/components/ui/modal";
import { projectDetailCopy as copy } from "@/content/projects";
import type { ProjectMedia } from "@/content/types";
import styles from "./project-pictures.module.css";

const SWIPE_PX = 48;
const OpenPicture = createContext<(src: string) => void>(() => {});

/** The screenshots of one project. Any `<ProjectPicture>` inside opens them full size, all in one viewer. */
export function ProjectPictures({ projectName, images, children }: { projectName: string; images: readonly ProjectMedia[]; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const many = images.length > 1;
  const step = (by: number) => { if (many) setIndex((current) => (current + by + images.length) % images.length); };
  const openPicture = useCallback((src: string) => {
    setIndex(Math.max(0, images.findIndex((image) => image.src === src)));
    setOpen(true);
  }, [images]);

  const image = images[index];

  return (
    <OpenPicture.Provider value={openPicture}>
      {children}
      {image ? (
        <Modal
          open={open}
          labelledBy="project-picture-title"
          compact="fullscreen"
          className={`detail-lightbox ${styles.viewer}`}
          onClose={() => setOpen(false)}
          events={{
            onKeyDown: (event: KeyboardEvent) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              step(event.key === "ArrowLeft" ? -1 : 1);
            },
            onTouchStart: (event: TouchEvent) => { touch.current = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }; },
            onTouchEnd: (event: TouchEvent) => {
              const start = touch.current;
              touch.current = null;
              if (!start) return;
              const x = event.changedTouches[0].clientX - start.x;
              const y = event.changedTouches[0].clientY - start.y;
              if (Math.abs(x) > SWIPE_PX && Math.abs(x) > Math.abs(y) * 1.2) step(x < 0 ? 1 : -1);
            },
          }}
        >
          <header className="m3-dialog-header">
            <div>
              <h2 id="project-picture-title" className="m3-dialog-title">{image.label && image.label !== image.alt ? image.label : projectName}</h2>
              <p className={`detail-lightbox-counter ${styles.counter}`} aria-live="polite">{copy.pictureView(image.viewport === "mobile")}{many ? ` · ${index + 1} of ${images.length}` : ""}</p>
            </div>
            <IconButton icon="close" variant="tonal" aria-label={copy.closePicture} onClick={closeDialog} />
          </header>
          <div className={styles.stage} tabIndex={0} role="region" aria-label="Screenshot">
            <Image
              key={image.src}
              src={image.src}
              alt={image.alt}
              width={image.width ?? 1440}
              height={image.height ?? 900}
              unoptimized
              className={styles.picture}
              style={{ "--ratio": (image.width ?? 1440) / (image.height ?? 900) } as CSSProperties}
            />
          </div>
          <footer className={styles.footer}>
            <p>{image.caption ? `${image.caption} — ${image.alt}` : image.alt}</p>
            {many ? <div>
              <IconButton icon="arrow-right" variant="tonal" className={styles.back} aria-label={copy.previousPicture} onClick={() => step(-1)} />
              <IconButton icon="arrow-right" variant="tonal" aria-label={copy.nextPicture} onClick={() => step(1)} />
            </div> : null}
          </footer>
        </Modal>
      ) : null}
    </OpenPicture.Provider>
  );
}

/** A screenshot that opens full size. */
export function ProjectPicture({ media, label, sizes, priority, className = "" }: {
  media: ProjectMedia;
  /** What the button says it opens, such as "Desktop". */
  label: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const open = useContext(OpenPicture);
  return (
    <button type="button" className={`detail-media-trigger ${styles.trigger} ${className} m3-state`} aria-haspopup="dialog" aria-label={`${label}, ${copy.openPicture}`} onClick={() => open(media.src)}>
      <ProjectMediaThumb media={media} sizes={sizes} priority={priority} className={styles.thumb} />
      <span className={styles.expand} aria-hidden="true"><Icon name="expand" /></span>
    </button>
  );
}
