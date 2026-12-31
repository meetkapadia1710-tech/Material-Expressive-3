"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import { useRouter } from "next/navigation";
import { interfaceCopy as copy } from "@/content/interface";
import { links } from "@/content/links";
import { useToast, toggleThemeChoice } from "@/components/interface-controls";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { closeDialog, Modal } from "@/components/ui/modal";
import { requestRoute } from "@/components/motion/request-route";
import { copyToClipboard } from "@/lib/clipboard";
import { commandLook } from "@/lib/command-looks";
import { getCommandItems, searchCommands, type CommandGroup, type CommandItem } from "@/lib/command-search";
import type { DialogSource } from "@/lib/grow-from-source";
import {
  isHapticEnabled,
  isSoundEnabled,
  playTactileSound,
  setHapticEnabledPref,
  setSoundEnabledPref,
  triggerFeedback,
  triggerHaptic,
} from "@/lib/sound-engine";
import type { CodingSearchEntry } from "@/lib/coding-stats";
import { turnBack, turnInto } from "@/lib/shapes/change-form";
import { shapeChange, type MaterialShapeName } from "@/lib/shapes/material-shapes";
import { splitName } from "@/lib/name-lines";
import styles from "./command-palette.module.css";

const RECENT_KEY = "portfolio-command-recent";

/** On the same line, give or take what a browser rounds. */
const SAME_LINE = 8;

/** The option that a key leads to from this one, as it lies on the screen: the options stand beside each other as well as below. */
function nextOption(options: readonly Element[], from: number, key: string) {
  const step = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
  if (step) return (from + step + options.length) % options.length;
  const down = key === "ArrowDown";
  const boxes = options.map((option) => option.getBoundingClientRect());
  const own = boxes[from];
  const beyond = boxes.map((box, index) => ({ box, index })).filter(({ box }) => down ? box.top > own.bottom - SAME_LINE : box.bottom < own.top + SAME_LINE);
  if (!beyond.length) return down ? 0 : options.length - 1;
  const line = down ? Math.min(...beyond.map(({ box }) => box.top)) : Math.max(...beyond.map(({ box }) => box.bottom));
  const middle = (box: DOMRect) => box.left + box.width / 2;
  const away = ({ box }: { box: DOMRect }) => Math.abs(middle(box) - middle(own));
  return beyond.filter(({ box }) => Math.abs((down ? box.top : box.bottom) - line) < SAME_LINE).reduce((first, next) => away(next) < away(first) ? next : first).index;
}

function itemId(item: CommandItem) {
  return `command-option-${item.group.toLowerCase()}-${item.id}`.replace(/[^a-z0-9_-]/gi, "-");
}

/** Marks what was typed. Where it is only found in other words of the item, nothing is marked. */
function Highlight({ text, query }: { text: string; query: string }) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter((term) => term && text.toLowerCase().includes(term));
  if (!terms.length) return text;
  // Longer ones first: the pattern takes the first that fits.
  const pattern = new RegExp(`(${terms.sort((a, b) => b.length - a.length).map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return <>{text.split(pattern).map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part)}</>;
}

/** The form and the icon of an item. The window can open on any page, so it brings its outlines itself. */
function Mark({ item }: { item: CommandItem }) {
  const { form, change, icon, color } = commandLook(item);
  return (
    <span className={styles.mark} data-color={color} aria-hidden="true">
      <span className={styles.form} data-form={form} data-change={change} style={{ clipPath: shapeChange(form, change)[0] }} />
      <Icon name={icon} filled />
    </span>
  );
}

export default function CommandPalette({
  open,
  source,
  onDismiss,
  codingEntries = [],
}: {
  open: boolean;
  source: DialogSource;
  onDismiss: () => void;
  codingEntries?: readonly CodingSearchEntry[];
}) {
  const notify = useToast();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const baseItems = useMemo(() => getCommandItems(codingEntries), [codingEntries]);
  const byId = useMemo(() => new Map(baseItems.map((item) => [item.id, item])), [baseItems]);

  // Runs after Modal has opened the dialog: a child's layout effects come first.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const viewport = window.visualViewport;
    const sync = () => {
      if (!viewport) return;
      dialog.style.setProperty("--visual-height", `${viewport.height}px`);
      dialog.style.setProperty("--visual-top", `${viewport.offsetTop}px`);
    };
    sync();
    viewport?.addEventListener("resize", sync);
    viewport?.addEventListener("scroll", sync);
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      viewport?.removeEventListener("resize", sync);
      viewport?.removeEventListener("scroll", sync);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
      const validIds = Array.isArray(saved)
        ? saved.filter((id): id is string => typeof id === "string" && byId.has(id)).slice(0, 5)
        : [];
      setRecentIds(validIds);
      if (Array.isArray(saved) && validIds.length !== saved.length) {
        localStorage.setItem(RECENT_KEY, JSON.stringify(validIds));
      }
    } catch { setRecentIds([]); }
  }, [open, byId]);

  const { best, groups } = useMemo(() => searchCommands(baseItems, query, recentIds), [baseItems, query, recentIds]);
  const flatItems = [...(best ? [best] : []), ...groups.flatMap((group) => group.items)];
  const activeItem = flatItems[activeIndex];

  function saveRecent(item: CommandItem) {
    const next = [item.id, ...recentIds.filter((id) => id !== item.id)].slice(0, 5);
    setRecentIds(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch {}
  }

  async function copyAddress() {
    const email = links.email.value;
    if (!email) return;
    playTactileSound("click");
    notify(copy.copied);
    const success = await copyToClipboard(email);
    if (!success) {
      notify(copy.copyFailed);
    } else {
      triggerHaptic("copy");
    }
  }

  function selectItem(item: CommandItem) {
    saveRecent(item);
    if (item.action === "copy-email") { void copyAddress(); return; }
    if (item.action === "toggle-theme") { triggerFeedback("toggle"); toggleThemeChoice(); return; }
    if (item.action === "toggle-sound") {
      const next = !isSoundEnabled();
      setSoundEnabledPref(next);
      notify(next ? copy.feedback.soundOn : copy.feedback.soundOff);
      return;
    }
    if (item.action === "toggle-haptics") {
      const next = !isHapticEnabled();
      setHapticEnabledPref(next);
      notify(next ? copy.feedback.hapticOn : copy.feedback.hapticOff);
      return;
    }
    if (item.href && item.external) { window.open(item.href, "_blank", "noopener,noreferrer"); return; }
    if (item.href) { triggerFeedback("tab"); requestRoute(item.href, router.push); }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (!flatItems.length) return;
    // In a text, left and right move the caret.
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || (!query && (event.key === "ArrowLeft" || event.key === "ArrowRight"))) {
      event.preventDefault();
      const options = [...resultsRef.current?.querySelectorAll("[role=option]") ?? []];
      if (options[activeIndex]) setActiveIndex(nextOption(options, activeIndex, event.key));
    }
    if (event.key === "Enter" && activeItem) {
      event.preventDefault();
      dialogRef.current?.close();
      selectItem(activeItem);
    }
  }

  useEffect(() => { setActiveIndex(0); }, [query]);
  useEffect(() => {
    if (open && activeItem) {
      const results = resultsRef.current;
      const option = document.getElementById(itemId(activeItem));
      if (results && option) {
        const top = option.offsetTop;
        const bottom = top + option.offsetHeight;
        // The first line shows its heading too, and what is higher than the list shows its beginning.
        if (activeIndex === 0) results.scrollTop = 0;
        else if (top < results.scrollTop || option.offsetHeight > results.clientHeight) results.scrollTop = top;
        else if (bottom > results.scrollTop + results.clientHeight) results.scrollTop = bottom - results.clientHeight;
      }
      if (activeItem.href && !activeItem.external) {
        router.prefetch(activeItem.href);
      }
    }
  }, [open, activeItem, activeIndex, router]);

  // The form of the one that is chosen has turned into another.
  const activeId = open && activeItem ? itemId(activeItem) : null;
  useEffect(() => {
    const form = activeId ? document.getElementById(activeId)?.querySelector<HTMLElement>("[data-change]") : null;
    if (!form) return;
    const [own, other] = [form.dataset.form, form.dataset.change] as [MaterialShapeName, MaterialShapeName];
    turnInto(form, own, other);
    return () => { if (form.isConnected) turnBack(form, own, other); };
  }, [activeId]);

  /** What makes an element the option for an item. */
  const option = (item: CommandItem, className: string) => {
    const index = flatItems.indexOf(item);
    return {
      id: itemId(item), role: "option", "aria-selected": index === activeIndex, className,
      "data-project-accent": item.project?.slug,
      onMouseMove: () => setActiveIndex(index),
      onClick: (event: ReactMouseEvent<HTMLElement>) => { closeDialog(event); selectItem(item); },
    } as const;
  };
  const groupName = ({ group }: CommandGroup) => copy.command[group.toLowerCase() as Lowercase<typeof group>];

  return <Modal open={open} source={source} dialogRef={dialogRef} labelledBy="command-palette-title" compact="fullscreen" className={styles.dialog} onClose={onDismiss}>
    <header className={styles.head}>
      <h2 id="command-palette-title">{copy.command.title}</h2>
      <IconButton icon="close" size="medium" className={styles.close} aria-label={copy.command.close} onClick={closeDialog} />
    </header>
    <div className={styles.field}><Icon name="search" /><input ref={inputRef} inputMode="search" enterKeyHint="go" role="combobox" aria-label={copy.command.triggerLabel} aria-autocomplete="list" aria-expanded="true" aria-controls="command-palette-list" aria-activedescendant={activeItem ? itemId(activeItem) : undefined} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onKeyDown} placeholder={copy.command.placeholder} autoComplete="off" /><kbd className="m3-key">ESC</kbd></div>
    {/* With nothing typed the list speaks for itself. */}
    <p className={query.trim() && flatItems.length ? styles.count : "sr-only"} role="status" aria-live="polite" aria-atomic="true">{copy.command.resultCount(flatItems.length)}</p>
    {/* One element scrolls and is the listbox, so the combobox's arrow keys cover keyboard scrolling. */}
    <div className={styles.results} ref={resultsRef} id="command-palette-list" role="listbox" aria-label={copy.command.results} aria-activedescendant={activeItem ? itemId(activeItem) : undefined}>
      {best ? <div {...option(best, styles.best)} data-cuts>
        <span className={styles.bestWords}>
          <small>{best.detail}</small>
          <strong>{best.project ? splitName(best.label).main : best.label}</strong>
          <span className={`button button--medium ${styles.go}`} aria-hidden="true">{copy.command.open}<Icon name={best.external ? "arrow-up-right" : "arrow-right"} /></span>
        </span>
        <Mark item={best} />
      </div> : null}
      {groups.map(({ group, items }) => <div role="group" aria-label={groupName({ group, items })} key={group}>
        {group === "Pages" && !best ? null : <h3 role="presentation">{groupName({ group, items })}</h3>}
        {best ? <div role="presentation" className={styles.rows}>{items.map((item) => (
          <div key={item.id} {...option(item, styles.row)}>
            <Mark item={item} />
            <span className={styles.words}><strong><Highlight text={item.label} query={query} /></strong>{item.detail ? <small>{item.detail}</small> : null}</span>
            {item.external ? <Icon name="arrow-up-right" /> : null}
          </div>
        ))}</div>
        : group === "Pages" ? <div role="presentation" className={styles.pages}>{items.map((item) => <div key={item.id} {...option(item, styles.page)}><Mark item={item} /><strong>{item.label}</strong></div>)}</div>
        : group === "Projects" ? <div role="presentation" className={styles.projects}>{items.map((item) => <div key={item.id} {...option(item, styles.project)}><small>{item.detail}</small><strong>{splitName(item.label).main}</strong></div>)}</div>
        : <div role="presentation" className={styles.pills}>{items.map((item) => <div key={item.id} {...option(item, styles.pill)}><Icon name={commandLook(item).icon} filled />{item.label}</div>)}</div>}
      </div>)}
      {flatItems.length ? null : <p role="presentation" className={styles.empty}>{copy.command.empty}</p>}
    </div>
  </Modal>;
}
