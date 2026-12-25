"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useToast } from "@/components/interface-controls";
import { IconButton, IconLink } from "@/components/ui/icon-button";
import { siteCopy } from "@/content/profile";
import { projectDetailCopy as copy } from "@/content/projects";
import { shareLink } from "@/lib/share";
import { playTactileSound, triggerHaptic } from "@/lib/sound-engine";
import { useOpenPicture } from "./project-pictures";
import styles from "./project-toolbar.module.css";

/** What matters most on the page, such as its live site. With a "#" it leads to a place on the page. */
export interface ProjectAction { href: string; label: string; icon: IconName }

/**
 * What to do with a project, near the thumb: an M3 floating toolbar with a FAB. Only on a phone,
 * where it takes the place of the navigation bar (app/globals.css). It stays while the page
 * scrolls, which M3 allows: folding it away cost frames (M3E_LOG.md).
 */
export function ProjectToolbar({ picture, next, action }: {
  /** The first screenshot, if there is one. */
  picture?: string;
  next: { slug: string; name: string } | null;
  action: ProjectAction | null;
}) {
  const toolbar = useRef<HTMLDivElement>(null);
  const toast = useToast();
  const openPicture = useOpenPicture();

  // The page has the same button with words on it. While that is on the screen, this one is not.
  // Set on the element itself: drawing the toolbar again would cost a frame in the middle of scrolling.
  useEffect(() => {
    const links = document.getElementById("project-links");
    if (!links) return;
    // What lies under the toolbar cannot be seen.
    const observer = new IntersectionObserver(([{ isIntersecting }]) => toolbar.current!.toggleAttribute("data-docked", isIntersecting), { rootMargin: "0px 0px -96px" });
    observer.observe(links);
    return () => observer.disconnect();
  }, []);

  const share = async () => {
    playTactileSound("click");
    const result = await shareLink(document.title, `${location.origin}${location.pathname}`);
    if (result === "copied") triggerHaptic("copy");
    if (result === "copied" || result === "failed") toast(copy.toolbar[result]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a, button")).filter((control) => control.checkVisibility({ visibilityProperty: true }));
    const at = controls.indexOf(event.target as HTMLElement);
    const to = ({ ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: controls.length - 1 } as Record<string, number | undefined>)[event.key];
    if (to === undefined) return;
    event.preventDefault();
    controls[to]?.focus();
  };

  const opensOutside = action && !action.href.startsWith("#");
  return (
    <div ref={toolbar} className={styles.toolbar} role="toolbar" aria-label={copy.toolbar.label} data-fixed-ui data-page-toolbar data-whole data-alone={!action || undefined} data-docked="" onKeyDown={onKeyDown}>
      <div className={styles.bar}>
        <IconLink className={styles.back} icon="arrow-right" href="/projects" aria-label={siteCopy.backToProjects} data-tooltip={siteCopy.backToProjects} data-returns />
        {picture ? <IconButton className={styles.scripted} icon="image" aria-label={copy.toolbar.pictures} data-tooltip={copy.toolbar.pictures} aria-haspopup="dialog" onClick={(event) => openPicture(picture, event.currentTarget)} /> : null}
        <IconButton className={styles.scripted} icon="share" aria-label={copy.toolbar.share} data-tooltip={copy.toolbar.share} onClick={share} />
        {next ? <IconLink icon="arrow-right" href={`/projects/${next.slug}`} rel="next" aria-label={`${copy.next}, ${next.name}`} data-tooltip={copy.next} /> : null}
      </div>
      {action ? (
        <div className={styles.action}>
          <a className={`${styles.fab} m3-state`} href={action.href} aria-label={opensOutside ? `${action.label} (opens in new tab)` : action.label} data-tooltip={action.label} {...(opensOutside ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Icon name={action.icon} /></a>
        </div>
      ) : null}
      <span data-whole-end hidden />
    </div>
  );
}
