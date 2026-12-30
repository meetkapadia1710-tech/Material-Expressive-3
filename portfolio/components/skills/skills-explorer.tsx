"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { useItemMotion } from "@/components/motion/use-item-motion";
import { useTurningForms } from "@/components/motion/use-turning-forms";
import { FilterSheet } from "@/components/shell/filter-sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChip } from "@/components/ui/filter-chip";
import { IconButton } from "@/components/ui/icon-button";
import { RollingText } from "@/components/ui/rolling-text";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { SearchField } from "@/components/ui/search-field";
import { interfaceCopy } from "@/content/interface";
import { skillsPageCopy as copy } from "@/content/skills";
import type { SkillCategory, SkillItem, SkillPractice } from "@/content/types";
import { useDialogSource } from "@/lib/grow-from-source";
import type { LeetCodeStats } from "@/lib/leetcode";
import { showDialog } from "@/lib/show-dialog";
import type { GroupLook, SkillLook } from "@/lib/skill-looks";
import { getSkillDetail, type SkillDetail } from "@/lib/skill-projects";
import { triggerFeedback } from "@/lib/sound-engine";
import { SkillDialog, type OpenSkill } from "./skill-dialog";
import styles from "./skills-explorer.module.css";

type SkillType = keyof typeof copy.types;
interface Filters { query: string; category: string; type: SkillType }

const ALL = "all";
const initialFilters: Filters = { query: "", category: ALL, type: ALL };
const types = Object.entries(copy.types) as [SkillType, string][];
const practiceOrder: readonly SkillPractice[] = ["hands-on", "learning", "study"];
const SEARCH_DELAY_MS = 180;
/** The groups take turns: primary, secondary, tertiary, inverse. */
const TONES = 4;

function readFilters(categories: readonly SkillCategory[]): Filters {
  const params = new URLSearchParams(location.search);
  const category = params.get("category") ?? ALL;
  const type = params.get("type") ?? ALL;
  return {
    query: params.get("q") ?? "",
    category: categories.some(({ id }) => id === category) ? category : ALL,
    type: type in copy.types ? type as SkillType : ALL,
  };
}

function matches(item: SkillItem, category: SkillCategory, filters: Filters) {
  if (filters.category !== ALL && filters.category !== category.id) return false;
  if (filters.type !== ALL && (filters.type === "hands-on") !== (item.practice === "hands-on")) return false;
  const query = filters.query.trim().toLowerCase();
  if (!query) return true;
  const detail = getSkillDetail(item.name);
  return [item.name, category.name, detail?.role, ...(detail?.projects.map((project) => project.name) ?? [])].some((text) => text?.toLowerCase().includes(query));
}

/** Below the first screen of a phone, until a filter changes the wall. */
const waits = { "data-later": "tile", className: "next-frame" };

type OpenTile = (skill: OpenSkill, look: SkillLook, pressed: HTMLElement) => void;

/** One of about 50. It is drawn again only when it changes itself, not with every dialog that opens. */
const SkillTile = memo(function SkillTile({ item, detail, look, tone, off, away, later, onOpen }: {
  item: SkillItem;
  detail?: SkillDetail | null;
  look: SkillLook;
  tone: number;
  off: boolean;
  /** Its dialog has its place for now. */
  away: boolean;
  later: boolean;
  onOpen: OpenTile;
}) {
  const projects = detail?.projects.length ?? 0;
  const { form, change, size, wide, y } = look;
  const place: CSSProperties = { fontSize: `max(12px, ${size} * var(--unit))`, paddingBlock: y ? `calc(${Math.max(0, y) * 2} * var(--unit)) calc(${Math.max(0, -y) * 2} * var(--unit))` : undefined };
  const words = <>
    <span className={styles.name} style={wide ? { maxWidth: `${wide}em` } : undefined}>{item.name}</span>
    {item.level ? <small>{` ${item.level}`}</small> : null}
  </>;
  return (
    <li {...(later ? waits : null)} hidden={off} data-motion-item data-away={away || undefined}>
      {detail && projects ? (
        <button type="button" className={styles.tile} style={place} aria-haspopup="dialog" aria-label={[item.name, item.level, copy.projectsLabel(projects)].filter(Boolean).join(", ")} onClick={(event) => onOpen({ ...detail, ...item, form, tone }, look, event.currentTarget)}>
          <MaterialForm className={styles.form} name={form} change={change} />{words}
          <span className={styles.projects}>{" "}<Icon name="layers" filled />{projects}</span>
        </button>
      ) : <span className={styles.tile} style={place}><MaterialForm className={styles.form} name={form} />{words}</span>}
    </li>
  );
});

export function SkillsExplorer({ categories, looks, leetCodeStats = null }: {
  categories: readonly SkillCategory[];
  /** The forms on the wall, worked out on the server. */
  looks: { skills: Record<string, SkillLook>; groups: Record<string, GroupLook> };
  leetCodeStats?: LeetCodeStats | null;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  // From the first filter on, no section keeps a height that was measured without one.
  const [touched, setTouched] = useState(false);
  const [skill, setSkill] = useState<OpenSkill | null>(null);
  const opener = useDialogSource();
  const filterDialog = useRef<HTMLDialogElement>(null);
  const { root, remember } = useItemMotion<HTMLDivElement>();
  useTurningForms(root);

  const change = useCallback((next: Partial<Filters>) => {
    remember();
    setTouched(true);
    setFilters((current) => ({ ...current, ...next }));
  }, [remember]);

  useEffect(() => {
    const restore = () => {
      const saved = readFilters(categories);
      setQuery(saved.query);
      setFilters(saved);
      setTouched((before) => before || Boolean(location.search));
      setReady(true);
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [categories]);
  useEffect(() => {
    if (!ready || query === filters.query) return;
    const timer = setTimeout(() => change({ query }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, filters.query, ready, change]);
  useEffect(() => {
    if (!ready) return;
    const url = new URL(location.href);
    for (const [key, value] of [["q", filters.query.trim()], ["category", filters.category], ["type", filters.type]] as const) {
      if (!value || value === ALL) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, "", url);
  }, [filters, ready]);

  const clearAll = () => { setQuery(""); change(initialFilters); };
  const closeSkill = useCallback(() => setSkill(null), []);
  const openSkill = useCallback<OpenTile>((next, { change: turned, form }, pressed) => {
    opener.from(pressed, pressed, [turned, form]);
    setSkill(next);
  }, [opener]);

  const groups = useMemo(() => categories
    .map((category) => ({ category, items: category.items.map((item) => ({ ...item, name: item.name.trim() })).filter((item) => item.name) }))
    .filter(({ items }) => items.length), [categories]);
  const details = useMemo(() => new Map(groups.flatMap(({ items }) => items.map(({ name }) => [name, getSkillDetail(name, leetCodeStats)] as const))), [groups, leetCodeStats]);
  const shown = useMemo(() => groups.map(({ category, items }) => new Set(items.filter((item) => matches(item, category, filters)).map((item) => item.name))), [groups, filters]);
  const total = groups.reduce((sum, { items }) => sum + items.length, 0);
  const count = shown.reduce((sum, names) => sum + names.size, 0);
  const categoryOptions = [{ id: ALL, name: copy.allCategories }, ...groups.map(({ category }) => category)];
  const applied = [
    ...(filters.category === ALL ? [] : [{ key: "category", label: categoryOptions.find(({ id }) => id === filters.category)?.name }]),
    ...(filters.type === ALL ? [] : [{ key: "type", label: copy.types[filters.type] }]),
  ];
  const filtered = Boolean(query) || applied.length > 0;

  const categoryChips = categoryOptions.map(({ id, name }) => (
    <FilterChip key={id} selected={filters.category === id} onClick={() => { triggerFeedback("toggle"); change({ category: id }); }}>{name}</FilterChip>
  ));

  return <>
    <div className={styles.toolbar} role="search" aria-label={copy.searchLabel}>
      <div className={styles.searchRow}>
        <SearchField id="skill-search" label={copy.searchLabel} value={query} onChange={setQuery} controls="skill-groups" />
        <fieldset className={`m3-connected m3-group ${styles.types}`}>
          <legend className="sr-only">{copy.typeLabel}</legend>
          {types.map(([value, label]) => (
            <label key={value} className="m3-connected-item m3-state">
              <input className="sr-only" type="radio" name="skill-type" value={value} checked={filters.type === value} onChange={() => { triggerFeedback("tab"); change({ type: value }); }} />
              {label}
            </label>
          ))}
        </fieldset>
        <span className={`m3-badged ${styles.compactFilters}`}>
          <IconButton icon="filter" variant="tonal" size="medium" aria-haspopup="dialog" aria-label={applied.length ? `Filters, ${applied.length} active` : "Filters"} onClick={() => { triggerFeedback("sheet"); if (filterDialog.current) showDialog(filterDialog.current); }} />
          {applied.length ? <span className="m3-badge" aria-hidden="true">{applied.length}</span> : null}
        </span>
      </div>
      <ScrollFade className={styles.categories} role="group" aria-label={copy.categoryLabel}>{categoryChips}</ScrollFade>
      {applied.length ? (
        <ScrollFade className={styles.applied}>
          {applied.map(({ key, label }) => <FilterChip key={key} aria-label={`Remove filter: ${label}`} onClick={() => { triggerFeedback("toggle"); change({ [key]: ALL }); }}>{label}<Icon name="close" /></FilterChip>)}
        </ScrollFade>
      ) : null}
    </div>
    <FilterSheet dialogRef={filterDialog} count={count} canClear={filtered} onClear={clearAll}>
      <fieldset><legend>{copy.typeLabel}</legend>{types.map(([value, label]) => <FilterChip key={value} selected={filters.type === value} onClick={() => { triggerFeedback("toggle"); change({ type: value }); }}>{label}</FilterChip>)}</fieldset>
      <fieldset><legend>{copy.categoryLabel}</legend>{categoryChips}</fieldset>
    </FilterSheet>

    <div className={styles.summary} data-whole>
      <p role="status" aria-live="polite" aria-atomic="true"><RollingText>{copy.resultsLabel(count, total)}</RollingText></p>
      {filtered ? <button type="button" className="button button-text button--small m3-state" onClick={() => { triggerFeedback("toggle"); clearAll(); }}>{interfaceCopy.clearFilters}</button> : null}
      <p className={styles.legend}><Icon name="layers" filled />{copy.projectsLegend}</p>
      <span data-whole-end hidden />
    </div>

    <div id="skill-groups" className={styles.wall} ref={root}>
      {groups.map(({ category, items }, index) => {
        const off = ({ name }: SkillItem) => !shown[index].has(name);
        const hidden = !shown[index].size;
        const practices = practiceOrder.filter((practice) => items.some((item) => item.practice === practice));
        const only = practices.length === 1 && copy.practiceLabels[practices[0]] !== category.name ? copy.practiceLabels[practices[0]] : null;
        const look = looks.groups[category.id];
        // On a phone only the first group is in view when the page opens.
        const later = index > 0 && !touched ? waits : null;
        return (
          <section key={category.id} id={`skills-section-${category.id}`} className={`${styles.group} ${styles.tone}`} data-tone={index % TONES} aria-labelledby={`skills-${category.id}-heading`} hidden={hidden}>
            <header {...later} className={`${styles.big} ${later ? "next-frame" : ""}`} hidden={hidden} data-motion-item>
              <MaterialForm className={styles.form} name={look.form} />
              <span className={styles.count} aria-hidden="true">{items.length}</span>
              <h2 id={`skills-${category.id}-heading`}>{category.name}</h2>
              {only ? <p>{only}</p> : null}
            </header>
            {practices.map((practice) => {
              const list = items.filter((item) => item.practice === practice);
              return (
                <div key={practice} className={styles.practice} data-practice={practice} hidden={list.every(off)}>
                  {practices.length > 1 ? <h3 {...later} hidden={list.every(off)} data-motion-item>{copy.practiceLabels[practice]}</h3> : null}
                  <ul>
                    {list.map((item) => <SkillTile key={item.name} item={item} detail={details.get(item.name)} look={looks.skills[item.name]} tone={index % TONES} off={off(item)} away={skill?.name === item.name} later={Boolean(later)} onOpen={openSkill} />)}
                  </ul>
                </div>
              );
            })}
            {category.note?.trim() ? <p className={styles.note} hidden={hidden} data-motion-item>{category.note}</p> : null}
          </section>
        );
      })}
      {count ? null : (
        <EmptyState icon="search" title={copy.emptyTitle} text={interfaceCopy.emptyDescription}>
          <button type="button" className="button button-primary button--medium m3-state" onClick={clearAll}>{interfaceCopy.clearFilters}</button>
        </EmptyState>
      )}
    </div>
    <SkillDialog skill={skill} source={opener} onClose={closeSkill} />
  </>;
}
