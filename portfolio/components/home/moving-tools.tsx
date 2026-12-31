"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MaterialForm } from "@/components/motion/material-form";
import { IconButton } from "@/components/ui/icon-button";
import { homeCopy } from "@/content/profile";
import type { Tool } from "@/lib/tool-rows";

/** Whoever has stopped them does not want to stop them again on the way back from another page. */
let stopped = false;

/** Rows of large names that pass by slowly. Each row is there twice, so it can go round without an end. They rest while nobody can see them. */
export function MovingTools({ rows }: { rows: readonly (readonly Tool[])[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [resting, setResting] = useState(stopped);
  const { stopLabel, moveLabel } = homeCopy.skills;

  useEffect(() => {
    const seen = new IntersectionObserver(([{ isIntersecting }]) => root.current?.toggleAttribute("data-seen-now", isIntersecting));
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={root} className="tools-moving" data-resting={resting || undefined}>
      <div className="tools-rows" aria-hidden="true">
        {rows.map((row, index) => (
          <div key={index} className="tools-row" style={{ "--tools": row.length } as CSSProperties}>
            {[0, 1].map((copy) => (
              <div key={copy} className="tools-run">
                {row.map(({ name, form }) => <span key={name} className="tool">{name}<MaterialForm name={form} className="tool-form" /></span>)}
              </div>
            ))}
          </div>
        ))}
      </div>
      <IconButton className="tools-pause" icon={resting ? "play" : "pause"} aria-label={resting ? moveLabel : stopLabel} data-tooltip={resting ? moveLabel : stopLabel} onClick={() => { stopped = !resting; setResting(stopped); }} />
    </div>
  );
}
