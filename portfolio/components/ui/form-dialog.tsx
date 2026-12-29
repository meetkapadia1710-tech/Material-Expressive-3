import type { ReactNode } from "react";
import { MaterialForm } from "@/components/motion/material-form";
import { IconButton } from "@/components/ui/icon-button";
import { Modal, closeDialog } from "@/components/ui/modal";
import type { DialogSource } from "@/lib/grow-from-source";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import styles from "./form-dialog.module.css";

/** Details that open out of one of Material's forms and close into it again. */
export function FormDialog({ id, open, source, onClose, form, color, tone, mark, title, supporting, closeLabel, children }: {
  /** Of its title. */
  id: string;
  open: boolean;
  source: DialogSource;
  onClose: () => void;
  form: MaterialShapeName;
  /** The class that gives `data-tone` its colors: `--strong` and `--on-strong`. */
  color: string;
  tone: number;
  /** What stands in the form. */
  mark: ReactNode;
  title: string;
  supporting: string;
  closeLabel: string;
  children: ReactNode;
}) {
  return (
    <Modal open={open} source={source} labelledBy={id} onClose={onClose} className={styles.dialog}>
      <span className={`${styles.cover} ${color}`} data-tone={tone} aria-hidden="true" />
      <header className={`m3-dialog-header ${styles.header}`}>
        <span className={`${styles.badge} ${color}`} data-tone={tone} aria-hidden="true"><MaterialForm className={styles.form} name={form} />{mark}</span>
        <div>
          <h2 id={id} className="m3-dialog-title">{title}</h2>
          <p className="m3-dialog-supporting">{supporting}</p>
        </div>
        <IconButton icon="close" variant="tonal" aria-label={closeLabel} onClick={closeDialog} />
      </header>
      {children}
    </Modal>
  );
}
