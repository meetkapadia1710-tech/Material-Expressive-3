"use client";

import { ThemeToggle } from "./interface-controls";
import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { profile, siteCopy } from "@/content/profile";
import { interfaceCopy } from "@/content/interface";
import { Icon } from "@/components/icon";
import { ColorSeedPicker } from "@/components/color-seed-picker";
import type { CodingSearchEntry } from "@/lib/coding-stats";
import { DestinationNav } from "@/components/shell/destination-nav";
import { destinations } from "@/components/shell/destinations";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { afterIntro } from "@/lib/intro-ready";

const loadCommandPalette = () => import("./command-palette");
const CommandPalette = lazy(loadCommandPalette);

function CommandPaletteController({ codingEntries = [] }: { codingEntries?: readonly CodingSearchEntry[] }) {
  const [paletteRequested, setPaletteRequested] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => {
    if (document.documentElement.dataset.introPending === "true") return;
    setPaletteRequested(true);
    setPaletteOpen(true);
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const preloadPalette = useCallback(() => { void loadCommandPalette().catch(() => {}); }, []);
  useEffect(() => {
    let cancelIdle: (() => void) | undefined;
    const cancel = afterIntro(() => {
      if ("requestIdleCallback" in window) {
        const handle = window.requestIdleCallback(preloadPalette, { timeout: 2000 });
        cancelIdle = () => window.cancelIdleCallback(handle);
      } else {
        const handle = setTimeout(preloadPalette, 1000);
        cancelIdle = () => clearTimeout(handle);
      }
    });
    return () => { cancel?.(); cancelIdle?.(); };
  }, [preloadPalette]);
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openPalette(); }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [openPalette]);

  return <>
    <button type="button" className="command-trigger m3-state" aria-label={interfaceCopy.command.triggerLabel} aria-keyshortcuts="Control+K Meta+K" aria-haspopup="dialog" onPointerEnter={preloadPalette} onFocus={preloadPalette} onClick={(event) => {
      event.currentTarget.focus({ preventScroll: true });
      openPalette();
    }}>
      <Icon name="search" /><span>{interfaceCopy.command.trigger}</span><kbd aria-hidden="true" data-shortcut={interfaceCopy.command.shortcut} />
    </button>
    {paletteRequested ? <Suspense fallback={null}><CommandPalette open={paletteOpen} onDismiss={closePalette} codingEntries={codingEntries} /></Suspense> : null}
  </>;
}

export function SiteNavigation({ codingEntries = [] }: { codingEntries?: readonly CodingSearchEntry[] } = {}) {
  const [brandHovered, setBrandHovered] = useState(false);
  return (
    <header className="site-header">
      <Link
        className="brand"
        href="/"
        data-tooltip={siteCopy.homeLinkLabel}
        onMouseEnter={() => setBrandHovered(true)}
        onMouseLeave={() => setBrandHovered(false)}
      >
        <MorphingShape
          className="brand-mark"
          shape="roundedSquare"
          viewShape="scalloped"
          hoverShape="scalloped"
          pressShape="diamond"
          focusShape="circle"
          morphed={brandHovered}
        >
          {profile.initials}
        </MorphingShape>
        <span className="brand-name" aria-hidden="true">{profile.displayName}.</span>
        <span className="sr-only">{profile.displayName} home</span>
      </Link>
      <DestinationNav label={siteCopy.navigationLabel} placement="header" destinations={destinations} />
      <div className="header-tools">
        <CommandPaletteController codingEntries={codingEntries} />
        <div className="header-palette"><ColorSeedPicker /></div>
        <ThemeToggle />
      </div>
    </header>
  );
}
