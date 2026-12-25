"use client";

import { lazy, Suspense, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MobileBottomBar } from "./mobile-bottom-bar";
import { ShortcutsModal } from "./shortcuts-modal";
import { SwRegistrar } from "./sw-registrar";
import {
  HAPTIC_PREFERENCE_EVENT,
  SOUND_PREFERENCE_EVENT,
  isHapticEnabled,
  isSoundEnabled,
  playTactileSound,
  setHapticEnabledPref,
  setSoundEnabledPref,
  triggerFeedback,
} from "@/lib/sound-engine";
import { toggleThemeChoice } from "@/components/interface-controls";
import { TooltipLayer } from "@/components/ui/tooltip";
import { requestRoute } from "@/components/motion/request-route";
import { useDialogSource } from "@/lib/grow-from-source";
import type { PhotoColors } from "@/lib/photo-colors";

/** Only for visitors who choose a photo. The picker asks for it while it reads the photo. */
const PhotoColorsCard = lazy(() => import("./photo-colors").then((loaded) => ({ default: loaded.PhotoColorsCard })));

function PhotoColorsRoom() {
  const [photo, setPhoto] = useState<PhotoColors | null>(null);
  const clear = useCallback(() => setPhoto(null), []);
  useEffect(() => {
    const onPhoto = (event: Event) => setPhoto((event as CustomEvent<PhotoColors>).detail);
    window.addEventListener("portfolio:photo-colors", onPhoto);
    return () => window.removeEventListener("portfolio:photo-colors", onPhoto);
  }, []);
  return photo ? <Suspense fallback={null}><PhotoColorsCard photo={photo} onGone={clear} /></Suspense> : null;
}

export function AppShellClientControls() {
  const router = useRouter();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const shortcutsSource = useDialogSource();
  const [singleKeyEnabled, setSingleKeyEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [hapticEnabled, setHapticEnabled] = useState(false);

  // Initialize and keep sound, haptic, and single-key shortcut preferences synchronized
  useEffect(() => {
    try {
      setSoundEnabled(isSoundEnabled());
      setHapticEnabled(isHapticEnabled());
      const singleKeyPref = localStorage.getItem("portfolio-single-key-shortcuts");
      if (singleKeyPref !== null) {
        setSingleKeyEnabled(singleKeyPref === "true");
      }
    } catch {}
    const onSoundPref = (event: Event) => setSoundEnabled(Boolean((event as CustomEvent<boolean>).detail));
    const onHapticPref = (event: Event) => setHapticEnabled(Boolean((event as CustomEvent<boolean>).detail));
    const onStorage = (event: StorageEvent) => {
      if (event.key === "portfolio-sound-enabled") setSoundEnabled(event.newValue === "true");
      if (event.key === "portfolio-haptic-enabled") setHapticEnabled(event.newValue === "true");
    };
    window.addEventListener(SOUND_PREFERENCE_EVENT, onSoundPref);
    window.addEventListener(HAPTIC_PREFERENCE_EVENT, onHapticPref);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SOUND_PREFERENCE_EVENT, onSoundPref);
      window.removeEventListener(HAPTIC_PREFERENCE_EVENT, onHapticPref);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const handleToggleSound = useCallback((enabled: boolean) => {
    setSoundEnabled(enabled);
    setSoundEnabledPref(enabled);
  }, []);

  const handleToggleHaptic = useCallback((enabled: boolean) => {
    setHapticEnabled(enabled);
    setHapticEnabledPref(enabled);
  }, []);

  const handleToggleSingleKey = useCallback((enabled: boolean) => {
    setSingleKeyEnabled(enabled);
    try {
      localStorage.setItem("portfolio-single-key-shortcuts", enabled ? "true" : "false");
    } catch {}
    triggerFeedback("toggle");
  }, []);

  const handleOpenCommandPalette = useCallback((row: HTMLElement) => {
    // The header owns the search (site-navigation.tsx).
    window.dispatchEvent(new CustomEvent<HTMLElement>("portfolio:open-search", { detail: row }));
  }, []);

  const handleOpenShortcuts = useCallback((row: HTMLElement) => {
    shortcutsSource.from(row);
    setShortcutsOpen(true);
    playTactileSound("click");
  }, [shortcutsSource]);

  // Global keyboard shortcuts listener
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // Ignore if user is typing inside an editable form element
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      // Check for ? to open shortcuts helper
      if (event.key === "?" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setShortcutsOpen((prev) => !prev);
        playTactileSound("click");
        return;
      }

      // Single-key navigation shortcuts (1-6) and theme toggle (t/T)
      if (singleKeyEnabled && !event.ctrlKey && !event.metaKey && !event.altKey) {
        switch (event.key) {
          case "1":
            event.preventDefault();
            playTactileSound("tick");
            requestRoute("/", router.push);
            break;
          case "2":
            event.preventDefault();
            playTactileSound("tick");
            requestRoute("/projects", router.push);
            break;
          case "3":
            event.preventDefault();
            playTactileSound("tick");
            requestRoute("/about", router.push);
            break;
          case "4":
            event.preventDefault();
            playTactileSound("tick");
            requestRoute("/skills", router.push);
            break;
          case "5":
            event.preventDefault();
            playTactileSound("tick");
            requestRoute("/achievements", router.push);
            break;
          case "6":
            event.preventDefault();
            playTactileSound("tick");
            requestRoute("/contact", router.push);
            break;
          case "t":
          case "T":
            event.preventDefault();
            playTactileSound("toggle");
            toggleThemeChoice();
            break;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [singleKeyEnabled, router]);

  return (
    <>
      <SwRegistrar />
      <TooltipLayer />
      <MobileBottomBar
        onOpenShortcuts={handleOpenShortcuts}
        onOpenCommandPalette={handleOpenCommandPalette}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        hapticEnabled={hapticEnabled}
        onToggleHaptic={handleToggleHaptic}
      />
      <PhotoColorsRoom />
      <ShortcutsModal
        open={shortcutsOpen}
        source={shortcutsSource}
        onClose={() => setShortcutsOpen(false)}
        singleKeyShortcutsEnabled={singleKeyEnabled}
        onToggleSingleKeyShortcuts={handleToggleSingleKey}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        hapticEnabled={hapticEnabled}
        onToggleHaptic={handleToggleHaptic}
      />
    </>
  );
}

