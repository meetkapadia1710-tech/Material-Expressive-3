"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { IconButton } from "@/components/ui/icon-button";
import { Modal, closeDialog } from "@/components/ui/modal";
import { projectDetailCopy as copy } from "@/content/projects";
import type { ProjectMedia } from "@/content/types";
import { useDialogSource } from "@/lib/grow-from-source";
import styles from "./project-pictures.module.css";

const OpenPicture = createContext<(src: string, trigger: HTMLElement) => void>(() => {});
export const useOpenPicture = () => useContext(OpenPicture);

/** The buttons that show a picture. The main screenshot can stand on the page twice. */
const triggersOf = (src: string) => Array.from(document.querySelectorAll<HTMLElement>(`[data-picture="${CSS.escape(src)}"]`));
const isOnScreen = (element: HTMLElement) => { const { top, bottom } = element.getBoundingClientRect(); return bottom > 0 && top < innerHeight; };
/** The picture itself: the panel that a page opens with cuts a part of it off. */
const pictureIn = (trigger: HTMLElement | null) => trigger?.querySelector("img") ?? trigger;

/** The screenshots of one project. Any `<ProjectPicture>` inside opens them full size, all in one viewer. */
export function ProjectPictures({ projectName, images, children }: { projectName: string; images: readonly ProjectMedia[]; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  /** The small pictures the page has already loaded. They stand in until the large ones arrive. */
  const [previews, setPreviews] = useState<(string | undefined)[]>([]);
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const opener = useDialogSource(frame);
  const pressed = useRef<HTMLElement | null>(null);
  /** Where a button or a key is taking the stage. A finger that takes over clears it. */
  const target = useRef<number | null>(null);
  const rest = useRef(0);
  const many = images.length > 1;
  const image = images[index];

  const openPicture = useCallback((src: string, trigger: HTMLElement) => {
    pressed.current = trigger;
    // Pressed somewhere else, such as in the toolbar, the picture itself still opens if it can be seen.
    opener.from(pictureIn(trigger.dataset.picture ? trigger : triggersOf(src).find(isOnScreen) ?? trigger));
    setPreviews(images.map((item) => triggersOf(item.src)[0]?.querySelector("img")?.currentSrc));
    setIndex(Math.max(0, images.findIndex((item) => item.src === src)));
    setOpen(true);
  }, [images, opener]);

  const leftOf = (place: number) => (stage.current?.children[place] as HTMLElement | undefined)?.offsetLeft ?? 0;
  const goTo = (to: number, behavior: ScrollBehavior) => stage.current?.scrollTo({ left: leftOf(to), behavior });
  const step = (by: number) => {
    if (!many) return;
    // Several quick steps count from where the last one is going.
    const next = ((target.current ?? index) + by + images.length) % images.length;
    target.current = next;
    setIndex(next);
    goTo(next, matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  };
  const release = () => { target.current = null; };
  const onScroll = () => {
    const { scrollLeft } = stage.current!;
    window.clearTimeout(rest.current);
    if (target.current === null) setIndex(Math.round(scrollLeft / (leftOf(1) || 1)));
    else if (Math.abs(scrollLeft - leftOf(target.current)) < 1) release();
    // Of two quick steps Chromium can stop the first and forget the second. Then it goes on from there.
    else rest.current = window.setTimeout(() => { if (target.current !== null) goTo(target.current, "smooth"); }, 120);
  };

  // The dialog has opened by now, but nothing has been drawn yet.
  useLayoutEffect(() => {
    if (open && index) goTo(index, "instant");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- later on the stage moves by itself
  }, [open]);
  // It closes into the picture that is shown, wherever that stands on the page.
  useLayoutEffect(() => {
    if (!open || !image) return;
    const triggers = triggersOf(image.src);
    const { current: opened } = pressed;
    // A button that shows no picture itself takes back one that is not on the screen.
    opener.returnTo(pictureIn(triggers.find((trigger) => trigger === opened) ?? triggers.find(isOnScreen) ?? (opened?.dataset.picture ? null : opened)));
  }, [open, image, opener]);

  return (
    <OpenPicture.Provider value={openPicture}>
      {children}
      {image ? (
        <Modal
          open={open}
          source={opener}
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
          }}
        >
          <header className="m3-dialog-header">
            <div>
              <h2 id="project-picture-title" className="m3-dialog-title">{image.label && image.label !== image.alt ? image.label : projectName}</h2>
              <p className={`detail-lightbox-counter ${styles.counter}`} aria-live="polite">{copy.pictureView(image.viewport === "mobile")}{many ? ` · ${index + 1} of ${images.length}` : ""}</p>
            </div>
            <IconButton icon="close" variant="tonal" aria-label={copy.closePicture} onClick={closeDialog} />
          </header>
          {/* The browser's own scrolling: a picture follows the finger, keeps its speed and comes to rest in its place. */}
          <div ref={frame} className={styles.frame}>
            <div ref={stage} className={styles.stage} tabIndex={0} role="region" aria-label="Screenshot" onScroll={onScroll} onPointerDown={release} onWheel={release}>
              {images.map((item, place) => {
                const width = item.width ?? 1440;
                const height = item.height ?? 900;
                const preview = previews[place];
                return (
                  <div key={item.src} className={styles.slide} aria-hidden={place !== index}>
                    <Image
                      src={item.src}
                      alt={item.alt}
                      width={width}
                      height={height}
                      unoptimized
                      loading={place === index ? "eager" : "lazy"}
                      className={styles.picture}
                      style={{ "--ratio": width / height, backgroundImage: preview && `url("${preview}")` } as CSSProperties}
                    />
                  </div>
                );
              })}
            </div>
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
export function ProjectPicture({ media, label, sizes, priority }: {
  media: ProjectMedia;
  /** What the button says it opens, such as "Desktop". */
  label: string;
  sizes: string;
  priority?: boolean;
}) {
  const open = useOpenPicture();
  return (
    <button type="button" className={`detail-media-trigger ${styles.trigger} m3-state`} data-picture={media.src} aria-haspopup="dialog" aria-label={`${label}, ${copy.openPicture}`} onClick={(event) => open(media.src, event.currentTarget)}>
      <ProjectMediaThumb media={media} sizes={sizes} priority={priority} className={styles.thumb} />
      <span className={styles.expand} aria-hidden="true"><Icon name="expand" /></span>
    </button>
  );
}
