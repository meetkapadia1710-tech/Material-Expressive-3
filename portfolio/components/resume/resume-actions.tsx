"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { useToast } from "@/components/interface-controls";
import { resumeCopy as copy } from "@/content/resume";
import { copyToClipboard } from "@/lib/clipboard";
import type { Resume } from "@/lib/resume";
import { resumeText } from "@/lib/resume-text";
import { playTactileSound, triggerHaptic } from "@/lib/sound-engine";
import styles from "./resume-page.module.css";

const COPIED_MS = 2500;

export function ResumeActions({ resume }: { resume: Resume }) {
  const toast = useToast();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [copied, setCopied] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function download() {
    try {
      const { resumePdf } = await import("@/lib/resume-pdf");
      const url = URL.createObjectURL(new Blob([resumePdf(resume)], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = copy.fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast(copy.downloadFailed);
    }
  }

  async function copyText() {
    playTactileSound("click");
    const success = await copyToClipboard(resumeText(resume));
    toast(success ? copy.copied : copy.copyFailed);
    if (!success) return;
    triggerHaptic("copy");
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <div className={styles.actions} data-whole role="group" aria-label={copy.actionsLabel}>
      <button type="button" className="button button-primary button--medium m3-state" onClick={download}><Icon name="download" />{copy.download}</button>
      <button type="button" className="button button-tonal button--medium m3-state" onClick={() => window.print()}><Icon name="print" />{copy.print}</button>
      <button type="button" className="button button-tonal button--medium m3-state" onClick={copyText}><Icon name={copied ? "check" : "copy"} />{copy.copy}</button>
      <span data-whole-end hidden />
    </div>
  );
}
