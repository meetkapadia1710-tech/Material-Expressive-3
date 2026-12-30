"use client";

import { useRef } from "react";
import Link from "next/link";
import { links } from "@/content/links";
import { interfaceCopy } from "@/content/interface";
import { profile, siteCopy } from "@/content/profile";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import { contactPart } from "@/lib/shared-project";
import { Icon } from "./icon";
import { useCopyEmail } from "./interface-controls";
import { MaterialForm } from "./motion/material-form";
import { useTurningForms } from "./motion/use-turning-forms";
import styles from "./page-end.module.css";
import { IconSwap } from "./ui/icon-swap";
import type { StagePage } from "./ui/stage";

export interface EndLook {
  colors: StagePage;
  form: MaterialShapeName;
  /** What the form turns into under the mouse, the keyboard focus or a finger. */
  change: MaterialShapeName;
  text?: string;
}

/** The color a page ends in: the way to say hello, as large as the title it begins with. */
export function PageEnd({ colors, form, change, text }: EndLook) {
  const root = useRef<HTMLDivElement>(null);
  const email = links.email.value ?? "";
  const { copied, copyAddress, field } = useCopyEmail(email);
  useTurningForms(root);

  return (
    <div ref={root} className={styles.end} data-stage={colors} data-whole {...contactPart("panel")}>
      <div className={styles.words}>
        <p className={styles.eyebrow}>{siteCopy.end.eyebrow}</p>
        <h2>{siteCopy.end.title}</h2>
        {text ? <p className={styles.text}>{text}</p> : null}
      </div>
      <nav className={`${styles.links} m3-group`} aria-label={siteCopy.footerLabel}>
        {(["github", "linkedin"] as const).map((id) => links[id].href ? (
          <a key={id} className="button button-secondary button--medium m3-state" href={links[id].href} target="_blank" rel="noopener noreferrer">
            <Icon name={id} /><span>{links[id].label}<span className="sr-only">, {interfaceCopy.newTab}</span></span>
          </a>
        ) : null)}
        {email ? <button type="button" className="button button-secondary button--medium m3-state" onClick={copyAddress}><IconSwap icon="copy" on={copied} /><span>{interfaceCopy.copyEmail}</span></button> : null}
      </nav>
      <div className={styles.note}>{field ?? <p><b>{profile.name}</b> <span aria-hidden="true">·</span> {siteCopy.footerNote}</p>}</div>
      <Link className={styles.hello} href="/contact" data-lean="24">
        <span className={styles.face} {...contactPart("shape")}>
          <span className={styles.art} data-lean-part><MaterialForm className={styles.form} name={form} change={change} /></span>
          <span className={styles.label}><Icon name="mail" filled />{siteCopy.end.action}</span>
        </span>
      </Link>
      <span data-whole-end hidden />
    </div>
  );
}
