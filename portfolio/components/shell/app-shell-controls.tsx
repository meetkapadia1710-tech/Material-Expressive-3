"use client";

import { useEffect, useState, useCallback, useTransition } from "react";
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
  type HapticKind,
  type SoundKind,
} from "@/lib/sound-engine";
import { toggleThemeChoice } from "@/components/interface-controls";

export function AppShellClientControls() {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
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

  const handlePlaySound = useCallback((kind: SoundKind) => {
    playTactileSound(kind);
  }, []);

  const handleTriggerFeedback = useCallback((kind: HapticKind) => {
    triggerFeedback(kind);
  }, []);

  const handleOpenCommandPalette = useCallback(() => {
    // Dispatch Ctrl+K keyboard event to activate the existing CommandPaletteController
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }));
  }, []);

  const handleOpenShortcuts = useCallback(() => {
    setShortcutsOpen(true);
    playTactileSound("click");
  }, []);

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
            startTransition(() => router.push("/"));
            break;
          case "2":
            event.preventDefault();
            playTactileSound("tick");
            startTransition(() => router.push("/projects"));
            break;
          case "3":
            event.preventDefault();
            playTactileSound("tick");
            startTransition(() => router.push("/about"));
            break;
          case "4":
            event.preventDefault();
            playTactileSound("tick");
            startTransition(() => router.push("/skills"));
            break;
          case "5":
            event.preventDefault();
            playTactileSound("tick");
            startTransition(() => router.push("/achievements"));
            break;
          case "6":
            event.preventDefault();
            playTactileSound("tick");
            startTransition(() => router.push("/contact"));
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
      <MobileBottomBar
        onOpenShortcuts={handleOpenShortcuts}
        onOpenCommandPalette={handleOpenCommandPalette}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        hapticEnabled={hapticEnabled}
        onToggleHaptic={handleToggleHaptic}
        onPlaySound={handlePlaySound}
        onTriggerFeedback={handleTriggerFeedback}
      />
      <ShortcutsModal
        open={shortcutsOpen}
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

