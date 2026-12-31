"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { IconName } from "@/components/icon";
import { PickedForm } from "@/components/motion/picked-form";
import { ProjectName } from "@/components/projects/project-name";
import { PRINCIPLE_REST, principleForms } from "@/lib/principle-looks";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./how-i-build.module.css";

export interface Principle { id: string; title: string; short: string; text: string; icon: IconName }

/** How high a name may get, in widths of its room: in a wide panel, and on a phone. */
const LOW = 0.24;
const HIGH = 0.5;

/**
 * The principles as one panel. The one that is picked fills it: its name in huge letters, its color, and its
 * button, which grows from a circle into a form. All of the texts are in the page, in the same place, so the
 * panel keeps its height. Without scripts and on paper they stand below each other.
 */
export function HowIBuild({ title, headingId, principles }: { title: string; headingId: string; principles: readonly Principle[] }) {
  const [picked, setPicked] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);

  const pick = (index: number) => {
    if (index === picked) return;
    triggerFeedback("toggle");
    setPicked(index);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const last = principles.length - 1;
    const next = { ArrowRight: picked === last ? 0 : picked + 1, ArrowLeft: picked === 0 ? last : picked - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
    tabs.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  return (
    <div className={styles.panel} data-picked={picked}>
      <h2 id={headingId} className={styles.heading}>{title}</h2>
      <div className={styles.texts}>
        {principles.map(({ id, title: name, text }, index) => (
          <div key={id} role="tabpanel" id={`principle-${id}`} aria-labelledby={`principle-${id}-tab`} className={styles.text} data-on={index === picked || undefined} data-side={index < picked ? "before" : index > picked ? "after" : undefined} inert={index !== picked}>
            <h3><ProjectName name={name} low={LOW} high={HIGH} look={styles} /></h3>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <div ref={tabs} role="tablist" aria-labelledby={headingId} className={styles.tabs} onKeyDown={onKeyDown}>
        {principles.map(({ id, short, icon }, index) => (
          <button key={id} type="button" role="tab" id={`principle-${id}-tab`} aria-controls={`principle-${id}`} aria-selected={index === picked} tabIndex={index === picked ? 0 : -1} className={styles.tab} onClick={() => pick(index)}>
            <PickedForm rest={PRINCIPLE_REST} form={principleForms[index % principleForms.length]} icon={icon} picked={index === picked} className={styles.form} />
            <span className={styles.short}>{short}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
