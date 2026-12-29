"use client";

import { SHORTCUTS, SHORTCUT_GROUPS } from "@/content/shortcuts";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { KeyText } from "@/components/ui/key-text";
import { closeDialog, Modal } from "@/components/ui/modal";
import { Switch } from "@/components/ui/switch";
import type { DialogSource } from "@/lib/grow-from-source";
import { FeedbackSwitches, type FeedbackSwitchesProps } from "./feedback-switches";

interface ShortcutsModalProps extends FeedbackSwitchesProps {
  open: boolean;
  source: DialogSource;
  onClose: () => void;
  singleKeyShortcutsEnabled: boolean;
  onToggleSingleKeyShortcuts: (enabled: boolean) => void;
}

export function ShortcutsModal({ open, source, onClose, singleKeyShortcutsEnabled, onToggleSingleKeyShortcuts, ...feedback }: ShortcutsModalProps) {
  return (
    <Modal open={open} source={source} labelledBy="shortcuts-dialog-title" onClose={onClose} compact="fullscreen">
      <div className="m3-dialog-header">
        <div>
          <h2 id="shortcuts-dialog-title" className="m3-dialog-title">Keyboard Shortcuts</h2>
          <p className="m3-dialog-supporting">Quick navigation & portfolio controls</p>
        </div>
        <IconButton icon="close" aria-label="Close shortcuts dialog" onClick={closeDialog} />
      </div>

      {/* WCAG 2.1.4: single-character shortcuts can be turned off. */}
      <div className="m3-list">
        <div className="m3-list-item">
          <Icon name="keyboard" />
          <span className="m3-list-text">Single-key Shortcuts<small>Allow number keys 1–6 and T without modifiers (WCAG 2.1.4)</small></span>
          <Switch checked={singleKeyShortcutsEnabled} onChange={onToggleSingleKeyShortcuts} aria-label="Enable single-character keyboard shortcuts" />
        </div>
        <FeedbackSwitches {...feedback} />
      </div>

      {SHORTCUT_GROUPS.map((group) => (
        <section key={group}>
          <h3 className="m3-list-title">{group}</h3>
          <ul className="m3-list">
            {SHORTCUTS.filter((shortcut) => shortcut.group === group).map((shortcut) => (
              <li key={shortcut.id} className="m3-list-item">
                <span className="m3-list-text">{shortcut.description}</span>
                <kbd className="m3-key"><KeyText>{shortcut.displayKey}</KeyText></kbd>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Modal>
  );
}
