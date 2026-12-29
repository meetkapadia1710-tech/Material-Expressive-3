"use client";

import { useCallback, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { useTurningForms } from "@/components/motion/use-turning-forms";
import { FormDialog } from "@/components/ui/form-dialog";
import { achievementsPageCopy as copy } from "@/content/achievements";
import type { Certificate } from "@/lib/certificate-looks";
import { useDialogSource, type DialogSource } from "@/lib/grow-from-source";
import { AchievementCards } from "./achievement-card";
import { AchievementDetails } from "./achievement-details";
import styles from "./certificates.module.css";

function CertificateDialog({ certificate, source, onClose }: { certificate: Certificate | null; source: DialogSource; onClose: () => void }) {
  // The last one stays until the closing motion has ended.
  const [shown, setShown] = useState(certificate);
  if (certificate && certificate !== shown) setShown(certificate);
  if (!shown) return null;
  return (
    <FormDialog
      id="certificate-title" open={Boolean(certificate)} source={source} onClose={onClose} closeLabel={copy.closeCertificate}
      form={shown.form} color={styles.tone} tone={shown.tone} mark={<Icon name="school" />}
      title={shown.title} supporting={[shown.organization, shown.dateLabel].filter(Boolean).join(" · ")}
    >
      <AchievementDetails entry={shown} />
    </FormDialog>
  );
}

/** Certificates as large badges with their year. Pressing one opens what it stands for. Without scripts nothing opens, so there they are cards. */
export function Certificates({ certificates }: { certificates: readonly Certificate[] }) {
  const root = useRef<HTMLUListElement>(null);
  const opener = useDialogSource();
  const [open, setOpen] = useState<Certificate | null>(null);
  const close = useCallback(() => setOpen(null), []);
  useTurningForms(root);

  return <>
    <ul ref={root} className={styles.badges} data-whole>
      {certificates.map((certificate) => {
        const { id, title, organization, year, form, change, tone } = certificate;
        return (
          <li key={id}>
            <button
              type="button" className={`${styles.badge} ${styles.tone}`} data-tone={tone} data-away={open === certificate || undefined}
              aria-haspopup="dialog" aria-label={[title, organization, year].filter(Boolean).join(", ")}
              onClick={({ currentTarget }) => { opener.from(currentTarget, currentTarget, [change, form]); setOpen(certificate); }}
            >
              <MaterialForm className={styles.form} name={form} change={change} />
              <Icon name="school" />
              {year ? <span>{year}</span> : null}
            </button>
            <h3>{title}</h3>
            {organization ? <p>{organization}</p> : null}
          </li>
        );
      })}
      <li data-whole-end hidden />
    </ul>
    <CertificateDialog certificate={open} source={opener} onClose={close} />
    <noscript><AchievementCards entries={certificates} icon="school" shape="cookie" /></noscript>
  </>;
}
