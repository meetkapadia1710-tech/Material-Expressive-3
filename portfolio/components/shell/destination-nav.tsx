"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";
import { slideNavigationIndicator } from "@/lib/shapes/navigation-indicator";
import { triggerFeedback } from "@/lib/sound-engine";
import { isCurrentDestination, moreDestinations, type Destination } from "./destinations";
import styles from "./destination-nav.module.css";

const MORE = "more";
/** A press that never becomes a visit gives the selection back after this long. */
const PRESS_TIMEOUT_MS = 1600;

function ItemContent({ id, icon, label, selected }: { id: string; icon: IconName; label: string; selected: boolean }) {
  return <>
    <span className={styles.icon}><span className={styles.pill} data-nav-pill={id} /><Icon name={icon} filled={selected} /></span>
    {/* The hidden bold copy keeps the item's width when the label turns bold. */}
    <span className={styles.label} data-label={label}>{label}</span>
  </>;
}

/**
 * The site's navigation: a bottom bar on compact, a rail on medium and a row in
 * the header on expanded. Every form uses these items, states and indicator.
 */
export function DestinationNav({ label, placement, destinations, more }: {
  label: string;
  placement: "header" | "edge";
  destinations: readonly Destination[];
  /** The bar and rail end with a button that opens the rest. */
  more?: { open: boolean; onOpen: () => void };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const listRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState<string>();
  const current = destinations.find((destination) => isCurrentDestination(pathname, destination.href))?.href
    ?? (more && moreDestinations.some((destination) => isCurrentDestination(pathname, destination.href)) ? MORE : undefined);
  const selected = more?.open ? MORE : pressed ?? current;
  const shown = useRef(selected);

  useEffect(() => { setPressed(undefined); }, [pathname]);
  useEffect(() => {
    if (!pressed) return;
    const timeout = setTimeout(() => setPressed(undefined), PRESS_TIMEOUT_MS);
    return () => clearTimeout(timeout);
  }, [pressed]);
  useLayoutEffect(() => {
    if (shown.current === selected) return;
    slideNavigationIndicator(listRef.current, shown.current, selected);
    shown.current = selected;
  }, [selected]);

  return (
    <nav className={placement === "header" ? styles.header : styles.edge} aria-label={label} data-fixed-ui={placement === "edge" || undefined}>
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
                if (event.isPrimary && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setPressed(href);
              }}
              onPointerCancel={() => setPressed(undefined)}
              onPointerLeave={(event) => { if (event.pointerType === "mouse" && event.buttons) setPressed(undefined); }}
              onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                triggerFeedback("tab");
                if (pathname !== href) { setPressed(href); return; }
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
            onClick={() => { triggerFeedback("sheet"); more.onOpen(); }}
          >
            <ItemContent id={MORE} icon="more" label="More" selected={selected === MORE} />
          </button>
        ) : null}
        <span data-whole-end hidden />
      </div>
    </nav>
  );
}
