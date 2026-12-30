"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/icon";
import { triggerFeedback } from "@/lib/sound-engine";
import "@/styles/menu.css";

export interface MaterialSelectOption {
  value: string;
  label: string;
}

const TYPE_AHEAD_MS = 600;

/** A chip that opens an M3 menu to pick one value. The first option means "no choice". */
export function MaterialSelect({ id, label, value, onChange, options, controls }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly MaterialSelectOption[];
  /** The id of what the choice changes. */
  controls?: string;
}) {
  const current = Math.max(0, options.findIndex((option) => option.value === value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(current);
  const root = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", until: 0 });
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useLayoutEffect(() => {
    if (open) menu.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const show = (index = current) => { setActive(index); setOpen(true); };
  const choose = (index: number) => {
    setOpen(false);
    triggerFeedback("toggle");
    if (options[index].value !== value) onChange(options[index].value);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1;
    const step: Record<string, number> = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    if (event.key in step) {
      event.preventDefault();
      if (open) setActive(step[event.key]);
      else show(event.key === "Home" ? 0 : event.key === "End" ? last : current);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(active); else show();
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = performance.now();
      typed.current = { text: (now < typed.current.until ? typed.current.text : "") + event.key.toLocaleLowerCase(), until: now + TYPE_AHEAD_MS };
      const match = options.findIndex((option) => option.label.toLocaleLowerCase().startsWith(typed.current.text));
      if (match >= 0) show(match);
    }
  };

  return (
    <div className="m3-select" ref={root}>
      <button
        type="button"
        id={id}
        role="combobox"
        className="m3-chip"
        data-selected={current > 0}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={controls ? `${menuId} ${controls}` : menuId}
        aria-activedescendant={open ? `${menuId}-${active}` : undefined}
        // Safari does not focus a button that is clicked, and the menu needs its keys.
        onClick={(event) => { event.currentTarget.focus(); triggerFeedback("toggle"); if (open) setOpen(false); else show(); }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      >
        {options[current]?.label}
        <Icon name="chevron-down" />
      </button>
      {/* It takes no focus: the button keeps it and names the active option. */}
      <ul className="m3-menu" id={menuId} ref={menu} role="listbox" aria-label={label} data-open={open || undefined} data-scroll-region onPointerDown={(event) => event.preventDefault()}>
        {options.map((option, index) => (
          <li
            key={option.value}
            id={`${menuId}-${index}`}
            role="option"
            className="m3-menu-item m3-state"
            aria-selected={index === current}
            data-active={(open && index === active) || undefined}
            onPointerMove={() => { if (index !== active) setActive(index); }}
            onClick={() => choose(index)}
          >
            <Icon name="check" />
            {option.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
