"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { ThemeToggle } from "@/components/interface-controls";
import { IconButton } from "@/components/ui/icon-button";
import { KeyText } from "@/components/ui/key-text";
import { closeDialog, Modal } from "@/components/ui/modal";
import { SheetDragHandle } from "@/components/ui/sheet-drag-handle";
import { interfaceCopy } from "@/content/interface";
import type { DialogSource } from "@/lib/grow-from-source";
import { triggerFeedback } from "@/lib/sound-engine";
import { isCurrentDestination, moreDestinations } from "./destinations";
import { FeedbackSwitches, type FeedbackSwitchesProps } from "./feedback-switches";
import { usePagePath } from "./use-page-path";
import styles from "./more-bottom-sheet.module.css";

export interface MoreBottomSheetProps extends FeedbackSwitchesProps {
  open: boolean;
  prepared?: boolean;
  source: DialogSource;
  onClose: () => void;
  /** Both open out of the row that was pressed. */
  onOpenShortcuts?: (row: HTMLElement) => void;
  onOpenCommandPalette?: (row: HTMLElement) => void;
  installPromptAvailable?: boolean;
  onTriggerInstall?: () => void;
}

export function MoreBottomSheet({
  open,
  prepared,
  source,
  onClose,
  onOpenShortcuts,
  onOpenCommandPalette,
  installPromptAvailable = false,
  onTriggerInstall,
  ...feedback
}: MoreBottomSheetProps) {
  const page = usePagePath();

  return (
    <Modal open={open} prepared={prepared} source={source} variant="sheet" labelledBy="more-sheet-title" onClose={onClose}>
      <SheetDragHandle data-sheet-drag-handle />

      <header>
        <h2 id="more-sheet-title">More Navigation & Tools</h2>
        <IconButton icon="close" aria-label="Close menu" onClick={(event) => { triggerFeedback("sheet"); closeDialog(event); }} />
      </header>

      <div className={styles.content}>
        <section>
          <p className="m3-list-title">Destinations</p>
          <div className="m3-list">
            {moreDestinations.map(({ href, label, icon, detail }) => {
              const current = isCurrentDestination(page, href);
              return (
                <Link key={href} href={href} className={`m3-list-item m3-state ${styles.destination}`} aria-current={current ? "page" : undefined} onClick={(event) => { triggerFeedback("tab"); closeDialog(event); }}>
                  <span className={styles.destinationIcon}><Icon name={icon} filled={current} /></span>
                  <span className="m3-list-text"><strong>{label}</strong><small>{detail}</small></span>
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <p className="m3-list-title">Tools & Palette</p>
          <div className="m3-list">
            {onOpenCommandPalette ? (
              <button type="button" className="m3-list-item m3-state" onClick={(event) => { onOpenCommandPalette(event.currentTarget); closeDialog(event); }}>
                <Icon name="search" /><span>Command Palette</span><kbd className="m3-key"><KeyText>⌘K</KeyText></kbd>
              </button>
            ) : null}
            {onOpenShortcuts ? (
              <button type="button" className="m3-list-item m3-state" onClick={(event) => { onOpenShortcuts(event.currentTarget); closeDialog(event); }}>
                <Icon name="keyboard" /><span>Shortcuts</span><kbd className="m3-key">?</kbd>
              </button>
            ) : null}
            {installPromptAvailable && onTriggerInstall ? (
              <button type="button" className="m3-list-item m3-state" onClick={(event) => { closeDialog(event); onTriggerInstall(); }}>
                <Icon name="download" /><span>Install App</span>
              </button>
            ) : null}
            <FeedbackSwitches {...feedback} />
          </div>
        </section>

        <section>
          <p className="m3-list-title">Appearance</p>
          <div className="m3-list">
            <div className={`m3-list-item ${styles.appearance}`}>
              <ThemeToggle />
            </div>
            <button type="button" className="m3-list-item m3-state" onClick={(event) => { window.dispatchEvent(new CustomEvent("portfolio:open-colors", { detail: event.currentTarget })); closeDialog(event); }}>
              <Icon name="palette" /><span>{interfaceCopy.colors.label}</span>
            </button>
          </div>
        </section>
      </div>
    </Modal>
  );
}
