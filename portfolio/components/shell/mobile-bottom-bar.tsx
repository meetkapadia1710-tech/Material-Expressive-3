"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Icon, type IconName } from "@/components/icon";
import { getFramerSpring } from "@/lib/shapes/spring-driver";
import type { HapticKind } from "@/lib/sound-engine";
import { MoreBottomSheet } from "./more-bottom-sheet";
import styles from "./mobile-bottom-bar.module.css";

interface Destination {
  href: string;
  label: string;
  icon: IconName;
}

const PRIMARY_DESTINATIONS: Destination[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/projects", label: "Projects", icon: "layers" },
  { href: "/about", label: "About", icon: "user" },
  { href: "/achievements", label: "Trophies", icon: "trophy" },
];

interface MobileBottomBarProps {
  onOpenShortcuts?: () => void;
  onOpenCommandPalette?: () => void;
  installPromptAvailable?: boolean;
  onTriggerInstall?: () => void;
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  hapticEnabled?: boolean;
  onToggleHaptic?: (enabled: boolean) => void;
  onPlaySound?: (kind: "click" | "tick" | "toggle") => void;
  onTriggerFeedback?: (kind: HapticKind) => void;
}

export function MobileBottomBar({
  onOpenShortcuts,
  onOpenCommandPalette,
  installPromptAvailable = false,
  onTriggerInstall,
  soundEnabled = false,
  onToggleSound,
  hapticEnabled = false,
  onToggleHaptic,
  onPlaySound,
  onTriggerFeedback,
}: MobileBottomBarProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [pressedDestination, setPressedDestination] = useState<string>();
  const moreActive = moreOpen || pathname === "/skills" || pathname === "/contact" || pathname === "/resume";
  useEffect(() => { setMoreOpen(false); setPressedDestination(undefined); }, [pathname]);
  useEffect(() => {
    if (!pressedDestination) return;
    const timeout = setTimeout(() => setPressedDestination(undefined), 1600);
    return () => clearTimeout(timeout);
  }, [pressedDestination]);
  const pill = <motion.span layoutId="mobile-destination-pill" className={styles.activePill} aria-hidden="true" transition={{ layout: getFramerSpring("spatial") }} />;

  return (
    <>
      <nav
        className={styles.bottomBar}
        data-fixed-ui
        aria-label="Mobile Navigation"
      >
        <div className={styles.barInner}>
          {PRIMARY_DESTINATIONS.map((dest) => {
            const active = pathname === dest.href || (dest.href !== "/" && pathname.startsWith(`${dest.href}/`));
            const highlighted = pressedDestination ? pressedDestination === dest.href : active;
            return (
              <Link
                key={dest.href}
                href={dest.href}
                data-mobile-destination
                data-highlighted={highlighted || undefined}
                prefetch={true}
                className={`${styles.navItem} ${highlighted ? styles.itemActive : ""}`}
                aria-current={active ? "page" : undefined}
                onPointerDown={event => {
                  if (event.isPrimary && event.button === 0) {
                    setPressedDestination(dest.href);
                  }
                }}
                onPointerCancel={() => setPressedDestination(undefined)}
                onPointerLeave={event => { if (event.pointerType === "mouse" && pressedDestination === dest.href) setPressedDestination(undefined); }}
                onClick={event => {
                  if (onTriggerFeedback) onTriggerFeedback("tab");
                  else onPlaySound?.("tick");
                  if (pathname === dest.href && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                    event.preventDefault();
                    setPressedDestination(undefined);
                    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
                  }
                }}
              >
                <div className={styles.iconContainer}>
                  {highlighted ? pill : null}
                  <span className={styles.iconSlot}>
                    <Icon name={dest.icon} filled={highlighted} />
                  </span>
                </div>
                <span className={styles.itemLabel}>{dest.label}</span>
              </Link>
            );
          })}

          {/* 5th Destination: More Sheet Trigger */}
          <button
            type="button"
            className={`${styles.navItem} ${moreActive && !pressedDestination ? styles.itemActive : ""}`}
            onClick={() => {
              if (onTriggerFeedback) onTriggerFeedback("sheet");
              else onPlaySound?.("click");
              setMoreOpen(true);
            }}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            aria-label="More navigation and settings"
          >
            <div className={styles.iconContainer}>
              {moreActive && !pressedDestination ? pill : null}
              <span className={styles.iconSlot}>
                <Icon name="more" />
              </span>
            </div>
            <span className={styles.itemLabel}>More</span>
          </button>
        </div>
      </nav>

      <MoreBottomSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        onOpenShortcuts={onOpenShortcuts}
        onOpenCommandPalette={onOpenCommandPalette}
        installPromptAvailable={installPromptAvailable}
        onTriggerInstall={onTriggerInstall}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        hapticEnabled={hapticEnabled}
        onToggleHaptic={onToggleHaptic}
      />
    </>
  );
}

