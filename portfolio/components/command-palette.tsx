"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { interfaceCopy as copy } from "@/content/interface";
import { homeCopy, navigation } from "@/content/profile";
import { getPublicProjects, hasProjectDetails, projectCatalogCopy } from "@/content/projects";
import { links } from "@/content/links";
import { skillCategories } from "@/content/skills";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import Image from "next/image";
import { useToast, toggleThemeChoice } from "@/components/interface-controls";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { KeyText } from "@/components/ui/key-text";
import { closeDialog, Modal } from "@/components/ui/modal";
import { requestRoute } from "@/components/motion/request-route";
import { copyToClipboard } from "@/lib/clipboard";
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
import styles from "./command-palette.module.css";

type GroupName = "Recent" | "Pages" | "Projects" | "Actions";
type CommandItem = {
  id: string;
  label: string;
  detail: string;
  group: GroupName;
  href?: string;
  external?: boolean;
  action?: "copy-email" | "toggle-theme" | "toggle-sound" | "toggle-haptics";
  searchText?: string;
  thumbnail?: string;
  queryOnly?: boolean;
};

const RECENT_KEY = "portfolio-command-recent";

function itemId(item: CommandItem) {
  return `command-option-${item.group.toLowerCase()}-${item.id}`.replace(/[^a-z0-9_-]/gi, "-");
}

function fuzzyScore(query: string, value: string) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const fields = value.split("\u0000").map((field) => field.toLowerCase());

  function scoreTerm(term: string) {
    let best = Number.POSITIVE_INFINITY;
    fields.forEach((field, fieldIndex) => {
      const fieldPriority = fieldIndex * 5;
      const exactIndex = field.indexOf(term);
      if (exactIndex >= 0) {
        const startsAtWord = exactIndex === 0 || /\W/.test(field[exactIndex - 1] ?? " ");
        const score = fieldPriority + (startsAtWord ? 0 : 2) + exactIndex * 0.02;
        best = Math.min(best, score);
        return;
      }

      let cursor = 0;
      let first = -1;
      let last = -1;
      for (const character of term) {
        const found = field.indexOf(character, cursor);
        if (found < 0) return;
        if (first < 0) first = found;
        last = found;
        cursor = found + 1;
      }

      const gaps = last - first + 1 - term.length;
      const maxGaps = Math.max(2, Math.floor(term.length / 3));
      if (gaps <= maxGaps) {
        best = Math.min(best, fieldPriority + 12 + gaps * 2 + first * 0.02);
      }
    });
    return best;
  }

  if (terms.length === 0) return 0;
  const scores = terms.map(scoreTerm);
  if (scores.some((score) => !Number.isFinite(score))) return null;
  return scores.reduce((total, score) => total + score, 0);
}

function Highlight({ text, query }: { text: string; query: string }) {
  const characters = query.toLowerCase().replace(/\s+/g, "").split("");
  const matched = new Set<number>();
  let cursor = 0;
  for (const character of characters) {
    const found = text.toLowerCase().indexOf(character, cursor);
    if (found < 0) continue;
    matched.add(found);
    cursor = found + 1;
  }
  if (matched.size === 0) return text;
  const chunks: { text: string; highlight: boolean }[] = [];
  for (const [index, character] of Array.from(text).entries()) {
    const highlight = matched.has(index);
    const last = chunks.at(-1);
    if (last?.highlight === highlight) last.text += character;
    else chunks.push({ text: character, highlight });
  }
  return <>{chunks.map((chunk, index) => chunk.highlight ? <mark key={index}>{chunk.text}</mark> : chunk.text)}</>;
}

function getBaseItems(codingEntries: readonly CodingSearchEntry[] = []): CommandItem[] {
  const pages: CommandItem[] = navigation.map((page) => ({ id: `page:${page.href}`, label: page.label, detail: page.href, group: "Pages", href: page.href }));
  const skills: CommandItem[] = skillCategories.flatMap((category) =>
    category.items.filter((skill) => skill.level).map((skill) => ({
      id: `skill:${category.id}:${skill.name}`,
      label: skill.name,
      detail: skill.level ?? "",
      group: "Pages",
      href: `/skills?q=${encodeURIComponent(skill.name)}`,
      queryOnly: true,
    })),
  );
  const statItems: CommandItem[] = codingEntries.map((entry) => ({
    id: entry.id,
    label: entry.label,
    detail: entry.detail,
    group: "Pages",
    href: entry.href,
    searchText: entry.searchText,
  }));
  const projectItems: CommandItem[] = getPublicProjects().map((project) => ({
    id: `project:${project.slug}`,
    label: project.name,
    detail: [project.category, project.status === "prototype" || project.status === "concept" ? projectCatalogCopy.statusLabels[project.status] : null].filter(Boolean).join(" · "),
    group: "Projects",
    thumbnail: getPrimaryDesktopMedia(project)?.src,
    href: hasProjectDetails(project) ? `/projects/${project.slug}` : `/projects?q=${encodeURIComponent(project.name)}`,
    searchText: [
      project.name,
      project.tagline,
      project.category,
      project.kind,
      project.status,
      project.clientProject ? "Client project" : null,
      ...(project.liveLinks?.flatMap((link) => [link.label, link.url]) ?? []),
      ...(project.stack ?? []),
    ].filter(Boolean).join(" "),
  }));
  const actions: CommandItem[] = [
    { id: "action:copy-email", label: copy.command.copyEmail, detail: links.email.value ?? "", group: "Actions", action: "copy-email" },
    ...(links.github.href ? [{ id: "action:github", label: copy.command.openGithub, detail: links.github.value ?? "", group: "Actions" as const, href: links.github.href, external: true }] : []),
    ...(links.linkedin.href ? [{ id: "action:linkedin", label: copy.command.openLinkedIn, detail: links.linkedin.value ?? "", group: "Actions" as const, href: links.linkedin.href, external: true }] : []),
    { id: "action:resume", label: copy.command.openResume, detail: "", group: "Actions", href: homeCopy.resumeCta.href },
    { id: "action:theme", label: copy.command.toggleTheme, detail: "", group: "Actions", action: "toggle-theme" },
    { id: "action:sound", label: copy.command.toggleSound, detail: copy.feedback.soundTitle, group: "Actions", action: "toggle-sound" },
    { id: "action:haptics", label: copy.command.toggleHaptics, detail: copy.feedback.hapticTitle, group: "Actions", action: "toggle-haptics" },
  ];
  return [...pages, ...skills, ...statItems, ...projectItems, ...actions];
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
  const baseItems = useMemo(() => getBaseItems(codingEntries), [codingEntries]);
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

  const groups = useMemo(() => {
    const recent = recentIds.map((id) => byId.get(id)).filter((item): item is CommandItem => Boolean(item)).map((item) => ({ ...item, group: "Recent" as const }));
    const source: { group: GroupName; items: CommandItem[] }[] = [
      { group: "Recent", items: recent },
      { group: "Pages", items: baseItems.filter((item) => item.group === "Pages" && (!item.queryOnly || query.trim())) },
      { group: "Projects", items: baseItems.filter((item) => item.group === "Projects") },
      { group: "Actions", items: baseItems.filter((item) => item.group === "Actions") },
    ];
    return source.map(({ group, items }) => ({
      group,
      items: items.map((item) => ({ item, score: query.trim() ? fuzzyScore(query, [item.label, item.detail, item.searchText ?? ""].join("\u0000")) : 0 }))
        .filter((result): result is { item: CommandItem; score: number } => result.score !== null && !(query.trim() && group !== "Recent" && recentIds.includes(result.item.id)))
        .sort((a, b) => a.score - b.score)
        .map(({ item }) => item),
    })).filter(({ items }) => items.length > 0);
  }, [baseItems, byId, query, recentIds]);
  const flatItems = groups.flatMap((group) => group.items);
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
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => (index + 1) % flatItems.length); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => (index - 1 + flatItems.length) % flatItems.length); }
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
        if (top < results.scrollTop) results.scrollTop = top;
        else if (bottom > results.scrollTop + results.clientHeight) results.scrollTop = bottom - results.clientHeight;
      }
      if (activeItem.href && !activeItem.external) {
        router.prefetch(activeItem.href);
      }
    }
  }, [open, activeItem, router]);

  let optionIndex = 0;
  return <Modal open={open} source={source} dialogRef={dialogRef} labelledBy="command-palette-title" compact="fullscreen" className={styles.dialog} onClose={onDismiss}>
    <h2 id="command-palette-title" className="sr-only">{copy.command.title}</h2>
    <div className={styles.searchRow}><Icon name="search" /><input ref={inputRef} inputMode="search" role="combobox" aria-label={copy.command.placeholder} aria-autocomplete="list" aria-expanded="true" aria-controls="command-palette-list" aria-activedescendant={activeItem ? itemId(activeItem) : undefined} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onKeyDown} placeholder={copy.command.placeholder} autoComplete="off" /><kbd className="m3-key">ESC</kbd><IconButton icon="close" aria-label="Close command palette" onClick={closeDialog} /></div>
    <p className={styles.resultCount} role="status" aria-live="polite" aria-atomic="true">{copy.command.resultCount(flatItems.length)}</p>
    {/* One element scrolls and is the listbox, so the combobox's arrow keys cover keyboard scrolling. */}
    <div className={styles.results} ref={resultsRef} id="command-palette-list" role="listbox" aria-label={copy.command.title} aria-activedescendant={activeItem ? itemId(activeItem) : undefined}>
      {groups.length ? groups.map(({ group, items }) => <div role="group" aria-label={copy.command[group.toLowerCase() as "recent" | "pages" | "projects" | "actions"]} key={group}>
        <h3 role="presentation" className={styles.groupHeading}>{copy.command[group.toLowerCase() as "recent" | "pages" | "projects" | "actions"]}</h3>
        {items.map((item) => {
          const index = optionIndex++;
          return <div id={itemId(item)} key={`${group}-${item.id}`} role="option" aria-selected={index === activeIndex} className={`${styles.option}${index === activeIndex ? ` ${styles.active}` : ""}`} onMouseMove={() => setActiveIndex(index)} onClick={(event) => { closeDialog(event); selectItem(item); }}>
            <span className={styles.optionContent}>
              {item.id.startsWith("project:") ? (
                item.thumbnail ? <Image src={item.thumbnail} width={44} height={32} alt="" className={styles.optionThumbnail} /> :
                  <span className={styles.optionProjectIcon} aria-hidden="true" data-project-accent={item.id.slice("project:".length)}><Icon name="layers" filled /></span>
              ) : null}
              <span className={styles.optionText}><strong><Highlight text={item.label} query={query} /></strong>{item.detail ? <small>{item.detail}</small> : null}</span>
            </span>
            <span className={styles.optionEnd}>{item.external ? <Icon name="arrow-up-right" /> : item.href ? <kbd><KeyText>↵</KeyText></kbd> : null}</span>
          </div>;
        })}
      </div>) : <p role="presentation" className={styles.empty}>{copy.command.empty}</p>}
    </div>
  </Modal>;
}
