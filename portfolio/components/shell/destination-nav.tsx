"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";
import { slideNavigationIndicator } from "@/lib/shapes/navigation-indicator";
import { triggerFeedback } from "@/lib/sound-engine";
import { isCurrentDestination, moreDestinations, type Destination } from "./destinations";
import { RailButton } from "./rail-button";
import { usePagePath } from "./use-page-path";
import styles from "./destination-nav.module.css";

const MORE = "more";
/** A press that never becomes a visit gives the selection back after this long. */
const PRESS_TIMEOUT_MS = 1600;
/** From here on the rail has every destination, below it the bar or the short rail (destination-nav.module.css). */
const WIDE_QUERY = "(width >= 840px)";
/** A finger that travels further is not pressing. Same value in touch-effects.ts. */
const TOUCH_SLOP_PX = 10;

function ItemContent({ id, icon, label, selected }: { id: string; icon: IconName; label: string; selected: boolean }) {
  return <>
    <span className={styles.icon}><span className={styles.pill} data-nav-pill={id} /><Icon name={icon} filled={selected} /></span>
    {/* The hidden bold copy keeps the item's width when the label turns bold. */}
    <span className={styles.label} data-label={label}>{label}</span>
  </>;
}

/**
 * The site's navigation: a bottom bar on compact, a rail on medium, and on expanded a rail
 * with every destination that can be opened wider. All use these items, states and indicator.
 */
export function DestinationNav({ label, placement, destinations, typing, more }: {
  label: string;
  /** `edge` is the bar and the short rail with "More", `rail` the one for expanded windows. */
  placement: "rail" | "edge";
  destinations: readonly Destination[];
  /** Someone fills in a form. The bar on a phone then hides. */
  typing?: boolean;
  /** The bar and rail end with a button that opens the rest. */
  more?: { open: boolean; onOpen: (control: HTMLElement) => void };
}) {
  const page = usePagePath();
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState<string>();
  const touch = useRef<{ x: number; y: number } | null>(null);
  const hasMore = Boolean(more);
  const keyOf = useCallback((path: string) => destinations.find((destination) => isCurrentDestination(path, destination.href))?.href
    ?? (hasMore && moreDestinations.some((destination) => isCurrentDestination(path, destination.href)) ? MORE : undefined), [destinations, hasMore]);
  const current = keyOf(page);
  const selected = more?.open ? MORE : pressed ?? current;
  const shown = useRef(selected);

  useEffect(() => { setPressed(undefined); }, [page]);
  // Every way to another page starts here: a link in the page, a key, search. The indicator
  // leaves at once and the page follows (motion-runtime.tsx). Only one of the site's two
  // navigations is on the screen, and WebKit crashes when the hidden one changes just before a page does.
  useEffect(() => {
    const onIntent = (event: Event) => {
      if (matchMedia(WIDE_QUERY).matches === (placement === "rail")) setPressed(keyOf((event as CustomEvent<{ to: string }>).detail.to));
    };
    window.addEventListener("portfolio:route-intent", onIntent);
    return () => window.removeEventListener("portfolio:route-intent", onIntent);
  }, [keyOf, placement]);
  useEffect(() => {
    if (!pressed) return;
    const timeout = setTimeout(() => setPressed(undefined), PRESS_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [pressed]);
  useLayoutEffect(() => {
    if (shown.current === selected) return;
    // Not even a look at the hidden one: that would lay out the whole new page while the screen stands still.
    if (matchMedia(WIDE_QUERY).matches === (placement === "rail")) slideNavigationIndicator(listRef.current, shown.current, selected);
    shown.current = selected;
  }, [selected, placement]);

  return (
    <nav className={placement === "rail" ? styles.rail : styles.edge} aria-label={label} data-fixed-ui data-typing={typing || undefined}>
      {placement === "rail" ? <RailButton className={styles.menu} /> : null}
      <div className={styles.list} ref={listRef} data-whole>
        <span className={styles.indicator} data-nav-indicator aria-hidden="true" />
        {destinations.map(({ href, label: name, icon }) => {
          const prefetch = () => router.prefetch(href);
          return (
            <Link
              key={href}
              href={href}
              prefetch
              className={styles.item}
              data-nav-item
              data-mobile-destination={placement === "edge" || undefined}
              data-highlighted={selected === href || undefined}
              aria-current={current === href ? "page" : undefined}
              onMouseEnter={prefetch}
              onFocus={prefetch}
              onPointerDown={(event) => {
                prefetch();
                touch.current = event.pointerType === "mouse" ? null : { x: event.clientX, y: event.clientY };
                if (event.isPrimary && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setPressed(href);
              }}
              onPointerMove={(event) => {
                if (!touch.current || Math.hypot(event.clientX - touch.current.x, event.clientY - touch.current.y) <= TOUCH_SLOP_PX) return;
                touch.current = null;
                setPressed(undefined);
              }}
              onPointerCancel={() => setPressed(undefined)}
              onPointerLeave={(event) => { if (event.pointerType === "mouse" && event.buttons) setPressed(undefined); }}
              onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                triggerFeedback("tab");
                if (page !== href) { setPressed(href); return; }
                event.preventDefault();
                setPressed(undefined);
                window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
              }}
            >
              <ItemContent id={href} icon={icon} label={name} selected={selected === href} />
            </Link>
          );
        })}
        {more ? (
          <button
            type="button"
            className={styles.item}
            data-nav-item
            data-highlighted={selected === MORE || undefined}
            aria-expanded={more.open}
            aria-haspopup="dialog"
            aria-label="More navigation and settings"
            onClick={(event) => { triggerFeedback("sheet"); more.onOpen(event.currentTarget); }}
          >
            <ItemContent id={MORE} icon="more" label="More" selected={selected === MORE} />
          </button>
        ) : null}
        <span data-whole-end hidden />
      </div>
    </nav>
  );
}
