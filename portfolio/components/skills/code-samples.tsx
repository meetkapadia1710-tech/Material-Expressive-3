"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { playMotion } from "@/components/motion/motion-tokens";
import { IconSwap } from "@/components/ui/icon-swap";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { Tabs } from "@/components/ui/tabs";
import { craftsmanshipCopy as copy, craftsmanshipSnippets as samples } from "@/content/skills";
import { copyToClipboard } from "@/lib/clipboard";
import { triggerFeedback, triggerHaptic } from "@/lib/sound-engine";
import styles from "./code-samples.module.css";

type SampleId = (typeof samples)[number]["id"];

const PREVIEW_LINES = 20;
const COPIED_MS = 2000;
/** How far a sample comes from the side of its tab. */
const SLIDE_PX = 32;
const TOKENS = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/.*$|#.*$|\b(?:import|export|from|const|let|return|if|else|async|await|for|in|def|class|yield|try|except|function|interface|number|raise)\b)/g;

/** Only what gets a color becomes an element of its own. */
function highlight(line: string): ReactNode {
  if (/^\s*(\/\/|\/?\*|#|""")/.test(line)) return <i>{line}</i>;
  return line.split(TOKENS).map((part, index) => {
    if (index % 2 === 0) return part;
    if (/^(\/\/|#)/.test(part)) return <i key={index}>{part}</i>;
    return /^["'`]/.test(part) ? <span key={index}>{part}</span> : <b key={index}>{part}</b>;
  });
}

function Code({ code, filename }: { code: string; filename: string }) {
  const [expanded, setExpanded] = useState(false);
  const lines = code.split("\n");
  const long = lines.length > PREVIEW_LINES + 4;
  return <>
    <ScrollFade as="pre" className={styles.code} tabIndex={0} role="region" aria-label={filename} hideScrollbar={false}>
      <code>{lines.slice(0, long && !expanded ? PREVIEW_LINES : undefined).map((line, index) => <span key={index} className={styles.line}>{highlight(line)}{"\n"}</span>)}</code>
    </ScrollFade>
    {long ? (
      <button type="button" className={`button button-text button--small m3-state ${styles.more}`} aria-expanded={expanded} onClick={() => { triggerFeedback("toggle"); setExpanded(!expanded); }}>
        <Icon name="chevron-down" />{expanded ? copy.showLess : copy.showAll(lines.length)}
      </button>
    ) : null}
  </>;
}

export function CodeSamples() {
  const [active, setActive] = useState<SampleId>(samples[0].id);
  const [copied, setCopied] = useState<SampleId | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const place = samples.findIndex(({ id }) => id === active);
  const before = useRef(place);

  useLayoutEffect(() => {
    const way = Math.sign(place - before.current);
    before.current = place;
    if (!content.current || !way || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    playMotion(content.current, { translate: [`${way * SLIDE_PX}px`, "0px"] }, "--m3-spatial-default");
    playMotion(content.current, { opacity: [0, 1] }, "--m3-effects-default");
  }, [place]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <section className={styles.samples} data-later="once" aria-labelledby="samples-heading">
      <header>
        <h2 id="samples-heading">{copy.heading}</h2>
        <p>{copy.subtitle}</p>
        <p className={styles.illustrative}><span className="m3-tag m3-tag--inset"><Icon name="flask" filled />{copy.sampleLabel}</span>{copy.sampleNote}</p>
      </header>
      <Tabs className={styles.tabs} label={copy.tabsLabel} tabs={samples.map(({ id, filename }) => ({ id, label: filename }))} value={active} onChange={setActive} />
      {samples.map((sample) => (
        <div key={sample.id} className={styles.panel} id={`${sample.id}-panel`} role="tabpanel" aria-labelledby={`${sample.id}-tab`} hidden={sample.id !== active}>
          {sample.id === active ? <div ref={content}>
            <div className={styles.about}>
              <div>
                <h3>{sample.title}</h3>
                <p>{sample.language}</p>
              </div>
              <button type="button" className="button button-secondary button--small m3-state" onClick={async () => {
                if (!await copyToClipboard(sample.code)) return;
                setCopied(sample.id);
                triggerHaptic("copy");
              }}>
                <IconSwap icon="copy" on={copied === sample.id} /><span aria-live="polite">{copied === sample.id ? copy.copiedLabel : copy.copyLabel}</span>
              </button>
            </div>
            <p>{sample.tagline}</p>
            <Code code={sample.code} filename={sample.filename} />
            <h4>{copy.architectureLabel}</h4>
            <p>{sample.architectureNote}</p>
          </div> : null}
        </div>
      ))}
    </section>
  );
}
