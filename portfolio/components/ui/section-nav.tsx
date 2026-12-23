"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import { useScrollFadeRef } from "@/components/ui/scroll-fade";
import { slideNavigationIndicator } from "@/lib/shapes/navigation-indicator";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./section-nav.module.css";

export interface PageSection { id: string; title: string; icon?: IconName }

/** A jump lands a little above or below the exact line, depending on what does the scrolling. */
const LANDING_TOLERANCE_PX = 48;
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

/**
 * The section being read. A section counts from where a jump to it lands. The last
 * ones may never get that far, because the page ends first: they share the scroll
 * distance that is left, so each still has its turn.
 */
export function sectionAt(landings: readonly number[], scrollY: number, maxScroll: number) {
  if (maxScroll <= 0) return 0;
  const reachable = landings.filter((landing) => landing <= maxScroll).length;
  const start = Math.max(0, landings[reachable - 1] ?? 0);
  const step = (maxScroll - start) / (landings.length - reachable || 1);
  let current = 0;
  landings.forEach((landing, index) => {
    const from = index < reachable ? landing - LANDING_TOLERANCE_PX : start + step * (index - reachable + 1) - 1;
    if (scrollY >= from) current = index;
  });
  return current;
}

function useSectionSpy(sections: readonly PageSection[]) {
  const [active, setActive] = useState(sections[0]?.id);
  // Set by a click: it stays selected until the reader scrolls.
  const chosen = useRef(false);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      if (chosen.current) return;
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const landings = sections.map(({ id }) => {
        const section = document.getElementById(id);
        return section ? section.getBoundingClientRect().top + scrollY - padding - (parseFloat(getComputedStyle(section).scrollMarginTop) || 0) : Infinity;
      });
      setActive(sections[sectionAt(landings, scrollY, document.documentElement.scrollHeight - innerHeight)]?.id);
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(read); };
    const release = () => { chosen.current = false; };
    const onKey = (event: KeyboardEvent) => { if (!event.defaultPrevented && SCROLL_KEYS.has(event.key)) release(); };
    const onHash = () => { release(); request(); };

    if (location.hash || scrollY) request();
    addEventListener("scroll", request, { passive: true });
    addEventListener("wheel", release, { passive: true });
    addEventListener("touchmove", release, { passive: true });
    addEventListener("keydown", onKey);
    addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("wheel", release);
      removeEventListener("touchmove", release);
      removeEventListener("keydown", onKey);
      removeEventListener("hashchange", onHash);
    };
  }, [sections]);

  return { active, choose: (id: string) => { chosen.current = true; setActive(id); } };
}

/**
 * Links to the sections of a page, with the site's navigation indicator on the one
 * being read. `row` scrolls sideways; `side` is a column from 840px and a row below.
 * The links are ordinary anchors: the page itself does the scrolling.
 */
export function SectionNav({ sections, label, variant = "row", className = "" }: {
  sections: readonly PageSection[];
  label: string;
  variant?: "row" | "side";
  className?: string;
}) {
  const { active, choose } = useSectionSpy(sections);
  const row = useRef<HTMLDivElement>(null);
  const setRow = useScrollFadeRef(row);
  const list = useRef<HTMLUListElement>(null);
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
