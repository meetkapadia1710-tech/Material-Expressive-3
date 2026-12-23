"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useScrollFadeRef } from "@/components/ui/scroll-fade";
import { drawReadingLine } from "@/lib/reading-line";
import { slideNavigationIndicator } from "@/lib/shapes/navigation-indicator";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./section-nav.module.css";

export interface PageSection { id: string; title: string; icon?: IconName }

/** A jump lands a little above or below the exact line, depending on what does the scrolling. */
const LANDING_TOLERANCE_PX = 48;
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

/**
 * How far the page is scrolled when the turn of each section begins: when a jump to it
 * lands. The last ones may never get that far, because the page ends first. They and the
 * one before them share the distance that is left, so each still has its turn.
 */
export function sectionStarts(landings: readonly number[], maxScroll: number) {
  const reachable = landings.filter((landing) => landing <= maxScroll).length;
  const last = Math.max(0, landings[reachable - 1] ?? 0);
  const share = (maxScroll - last) / (landings.length - reachable + 1);
  return landings.map((landing, index) => index < reachable ? Math.max(0, landing - LANDING_TOLERANCE_PX) : last + share * (index - reachable + 1));
}

export const sectionAt = (starts: readonly number[], scrollY: number) => Math.max(0, starts.findLastIndex((start) => scrollY >= start));

/** Where a jump to each section lands. */
function measureLandings(sections: readonly PageSection[]) {
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return sections.map(({ id }) => {
    const section = document.getElementById(id);
    return section ? section.getBoundingClientRect().top + scrollY - padding - (parseFloat(getComputedStyle(section).scrollMarginTop) || 0) : Infinity;
  });
}

function useSectionSpy(sections: readonly PageSection[], list: RefObject<HTMLUListElement | null>) {
  const [active, setActive] = useState(sections[0]?.id);
  // Set by a click: it stays selected until the reader scrolls.
  const chosen = useRef(false);

  useEffect(() => {
    let starts: number[] = [];
    const read = () => { if (!chosen.current) setActive(sections[sectionAt(starts, scrollY)]?.id); };
    // The sections keep their places until the page changes its height, so scrolling measures nothing.
    const measure = () => {
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      starts = maxScroll > 0 ? sectionStarts(measureLandings(sections), maxScroll) : [];
      if (list.current) drawReadingLine(list.current, starts, maxScroll);
      read();
    };
    const release = () => { chosen.current = false; };
    const onKey = (event: KeyboardEvent) => { if (!event.defaultPrevented && SCROLL_KEYS.has(event.key)) release(); };
    const onHash = () => { release(); read(); };

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    addEventListener("scroll", read, { passive: true });
    addEventListener("wheel", release, { passive: true });
    addEventListener("touchmove", release, { passive: true });
    addEventListener("keydown", onKey);
    addEventListener("hashchange", onHash);
    return () => {
      observer.disconnect();
      removeEventListener("scroll", read);
      removeEventListener("wheel", release);
      removeEventListener("touchmove", release);
      removeEventListener("keydown", onKey);
      removeEventListener("hashchange", onHash);
    };
  }, [sections, list]);

  return { active, choose: (id: string) => { chosen.current = true; setActive(id); } };
}

/**
 * Links to the sections of a page, with the site's navigation indicator on the one
 * being read. `row` scrolls sideways; `side` is a column from 840px and a row below.
 * `progress` adds a line beside them that shows how far the reader is.
 * The links are ordinary anchors: the page itself does the scrolling.
 */
export function SectionNav({ sections, label, variant = "row", progress = false, className = "" }: {
  sections: readonly PageSection[];
  label: string;
  variant?: "row" | "side";
  progress?: boolean;
  className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const setRow = useScrollFadeRef(row);
  const list = useRef<HTMLUListElement>(null);
  const { active, choose } = useSectionSpy(sections, list);
  const shown = useRef(active);

  useLayoutEffect(() => {
    if (shown.current === active) return;
    slideNavigationIndicator(list.current, shown.current, active);
    shown.current = active;
    const scroller = row.current;
    const link = list.current?.querySelector<HTMLElement>("[aria-current]");
    if (scroller && link && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollTo({ left: link.offsetLeft - (scroller.clientWidth - link.offsetWidth) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }, [active]);

  return (
    <nav className={`${styles.nav} ${className}`.trim()} data-variant={variant} aria-label={label}>
      <div ref={setRow} className={styles.scroller} data-scroll-region data-scroll-fade="true" data-hide-scrollbar="true">
        <ul ref={list} className={styles.list}>
          <li className={styles.indicator} data-nav-indicator aria-hidden="true" />
          {progress ? <li className={styles.line} data-reading-line aria-hidden="true"><span className={styles.track} /><svg><path pathLength="1" /></svg></li> : null}
          {sections.map(({ id, title, icon }) => (
            <li key={id}>
              <a
                className={`${styles.link} m3-state`}
                href={`#${id}`}
                data-nav-pill={id}
                aria-current={active === id ? "location" : undefined}
                onClick={(event) => {
                  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  triggerFeedback("tab");
                  choose(id);
                }}
              >
                {icon ? <Icon name={icon} /> : null}
                <span className={styles.label} data-label={title}>{title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
