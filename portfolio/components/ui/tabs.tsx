"use client";

import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { useScrollFadeRef } from "@/components/ui/scroll-fade";
import { slideNavigationIndicator } from "@/lib/shapes/navigation-indicator";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./section-nav.module.css";

/**
 * Tabs in the site's floating pill, with its navigation indicator. The panels are the
 * page's own: give each `role="tabpanel"`, `id="<id>-panel"` and `aria-labelledby="<id>-tab"`.
 */
export function Tabs<T extends string>({ tabs, value, onChange, label, className = "" }: {
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const setRow = useScrollFadeRef(row);
  const list = useRef<HTMLDivElement>(null);
  const shown = useRef(value);

  useLayoutEffect(() => {
    if (shown.current === value) return;
    slideNavigationIndicator(list.current, shown.current, value);
    shown.current = value;
    list.current?.querySelector("[aria-selected='true']")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [value]);

  const select = (id: T) => { if (id !== value) { triggerFeedback("tab"); onChange(id); } };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    list.current?.querySelectorAll<HTMLElement>("[role='tab']")[next]?.focus();
    select(tabs[next].id);
  };

  return (
    <div className={`${styles.nav} ${className}`.trim()}>
      <div ref={setRow} className={styles.scroller} data-scroll-region data-scroll-fade="true" data-hide-scrollbar="true">
        <div ref={list} className={styles.list} role="tablist" aria-label={label}>
          <span className={styles.indicator} data-nav-indicator aria-hidden="true" />
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${tab.id}-tab`}
              aria-controls={`${tab.id}-panel`}
              aria-selected={tab.id === value}
              tabIndex={tab.id === value ? 0 : -1}
              className={`${styles.link} m3-state`}
              data-nav-pill={tab.id}
              onClick={() => select(tab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <span className={styles.label} data-label={tab.label}>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
