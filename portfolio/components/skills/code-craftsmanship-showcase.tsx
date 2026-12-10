"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { craftsmanshipCopy, craftsmanshipSnippets } from "@/content/skills";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { getFramerSpring } from "@/lib/shapes/spring-driver";
import { copyToClipboard } from "@/lib/clipboard";
import { playTactileSound, triggerFeedback, triggerHaptic } from "@/lib/sound-engine";

function renderHighlightedCode(line: string) {
  const trimmed = line.trim();
  if (trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
    return <span className="craftsmanship-token-comment">{line}</span>;
  }
  const tokenRegex = /(\b(?:import|export|from|const|let|var|function|return|if|else|async|await|def|class|type|interface|serial|text|integer|timestamp|boolean|void)\b|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/.*$|#.*$|\b\d+\b)/g;
  const parts = line.split(tokenRegex);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith("//") || part.startsWith("#")) {
          return <span key={i} className="craftsmanship-token-comment">{part}</span>;
        }
        if ((part.startsWith('"') && part.endsWith('"')) || (part.startsWith("'") && part.endsWith("'")) || (part.startsWith("`") && part.endsWith("`"))) {
          return <span key={i} className="craftsmanship-token-string">{part}</span>;
        }
        if (/^(?:import|export|from|const|let|var|function|return|if|else|async|await|def|class|type|interface|serial|text|integer|timestamp|boolean|void)$/.test(part)) {
          return <span key={i} className="craftsmanship-token-keyword">{part}</span>;
        }
        if (/^\d+$/.test(part)) {
          return <span key={i} className="craftsmanship-token-number">{part}</span>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export function CodeCraftsmanshipShowcase() {
  const [activeTab, setActiveTab] = useState<string>(craftsmanshipSnippets[0].id);
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  const activeSnippet = craftsmanshipSnippets.find((s) => s.id === activeTab) ?? craftsmanshipSnippets[0];

  const handleCopy = async () => {
    // Instant optimistic feedback (0ms)
    setCopied(true);
    playTactileSound("click");
    const success = await copyToClipboard(activeSnippet.code);
    if (!success) {
      setCopied(false);
    } else {
      triggerHaptic("copy");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <aside className="craftsmanship-container" aria-labelledby="craftsmanship-heading">
      <div className="craftsmanship-header">
        <div className="craftsmanship-title-group">
          <p className="eyebrow">{craftsmanshipCopy.eyebrow}</p>
          <h2 id="craftsmanship-heading">{craftsmanshipCopy.heading}</h2>
          <p className="craftsmanship-subtitle">{craftsmanshipCopy.subtitle}</p>
        </div>
        <button
          type="button"
          className="craftsmanship-toggle-button"
          onClick={() => { triggerFeedback("toggle"); setIsExpanded((prev) => !prev); }}
          aria-expanded={isExpanded}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isExpanded ? "collapse" : "expand"}
              initial={{ opacity: 0, y: isExpanded ? -3 : 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: isExpanded ? 3 : -3 }}
              transition={{ duration: 0.15 }}
            >
              {isExpanded ? craftsmanshipCopy.collapseLabel : craftsmanshipCopy.expandLabel}
            </motion.span>
          </AnimatePresence>
          <motion.svg
            className="craftsmanship-toggle-icon"
            animate={{ rotate: isExpanded ? 0 : 180 }}
            transition={getFramerSpring("effects")}
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="18 15 12 9 6 15" />
          </motion.svg>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            key="craftsmanship-collapse"
            className="craftsmanship-collapse-wrapper"
            initial={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0, scale: 0.985, overflow: "hidden" }}
            animate={shouldReduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1, scale: 1, transitionEnd: { overflow: "visible" } }}
            exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0, scale: 0.985, overflow: "hidden" }}
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : getFramerSpring("spatial")
            }
            style={{ transformOrigin: "top center" }}
          >
            <div className="craftsmanship-collapse-inner">
              <div className="craftsmanship-viewer">
                {/* Tabs */}
                <ScrollFade className="craftsmanship-tab-bar" hideScrollbar role="tablist" aria-label="Code snippet tabs">
                  {craftsmanshipSnippets.map((snippet, index) => {
                    const selected = snippet.id === activeTab;
                    return (
                      <button
                        key={snippet.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        aria-controls={`panel-${snippet.id}`}
                        id={`tab-${snippet.id}`}
                        className={`craftsmanship-tab${selected ? " craftsmanship-tab-active" : ""}`}
                        onClick={() => {
                          if (!selected) triggerFeedback("tab");
                          setActiveTab(snippet.id);
                          setCopied(false);
                        }}
                        onKeyDown={(event) => {
                          const { key } = event;
                          if (key !== "ArrowRight" && key !== "ArrowLeft" && key !== "Home" && key !== "End") return;
                          event.preventDefault();
                          const last = craftsmanshipSnippets.length - 1;
                          const nextIndex = key === "Home" ? 0 : key === "End" ? last
                            : (index + (key === "ArrowRight" ? 1 : -1) + craftsmanshipSnippets.length) % craftsmanshipSnippets.length;
                          const next = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex];
                          next?.focus();
                          next?.click();
                        }}
                      >
                        {selected ? (
                          <motion.span
                            layoutId="active-craftsmanship-tab-pill"
                            className="craftsmanship-tab-active-pill"
                            transition={getFramerSpring("spatial")}
                          />
                        ) : null}
                        <span className="craftsmanship-tab-dot" />
                        <span className="craftsmanship-tab-filename">{snippet.filename}</span>
                        <span className="craftsmanship-tab-lang">{snippet.language}</span>
                      </button>
                    );
                  })}
                </ScrollFade>

                {craftsmanshipSnippets.map((snippet) => (
                  <div
                    key={snippet.id}
                    id={`panel-${snippet.id}`}
                    role="tabpanel"
                    aria-labelledby={`tab-${snippet.id}`}
                    hidden={snippet.id !== activeTab}
                  >
                    {snippet.id === activeTab ? (
                      <motion.div
                        className="craftsmanship-panel"
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          shouldReduceMotion
                            ? { duration: 0.01 }
                            : { duration: 0.2, ease: [0.2, 0, 0, 1] }
                        }
                      >
                        <div className="craftsmanship-panel-meta">
                          <div>
                            <h3 className="craftsmanship-snippet-title">{activeSnippet.title}</h3>
                            <p className="craftsmanship-snippet-tagline">{activeSnippet.tagline}</p>
                          </div>
                          <button
                            type="button"
                            className="craftsmanship-copy-button"
                            onClick={handleCopy}
                            aria-label={copied ? "Copied!" : `Copy Code from ${activeSnippet.filename}`}
                          >
                            {copied ? (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                                <span>Copy Code</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="craftsmanship-code-wrapper">
                          <ScrollFade as="pre" className="craftsmanship-pre" hideScrollbar tabIndex={0} aria-label={`${activeSnippet.filename} source code`}>
                            <code>
                              {activeSnippet.code.split("\n").map((line, idx) => (
                                <div key={idx} className="craftsmanship-code-line">
                                  <span className="craftsmanship-line-number" aria-hidden="true">
                                    {idx + 1}
                                  </span>
                                  <span className="craftsmanship-line-text">{renderHighlightedCode(line)}</span>
                                </div>
                              ))}
                            </code>
                          </ScrollFade>
                        </div>

                        <div className="craftsmanship-architecture-box">
                          <span className="craftsmanship-arch-label">Architectural Design Note</span>
                          <p className="craftsmanship-arch-text">{activeSnippet.architectureNote}</p>
                        </div>
                      </motion.div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </aside>
  );
}
