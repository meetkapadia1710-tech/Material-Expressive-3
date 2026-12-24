"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { useItemMotion } from "@/components/motion/use-item-motion";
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
import { groupColumns } from "@/lib/skill-groups";
import { getSkillDetail, type SkillDetail } from "@/lib/skill-projects";
import { triggerFeedback } from "@/lib/sound-engine";
import { SkillDialog } from "./skill-dialog";
import styles from "./skills-explorer.module.css";

type SkillType = keyof typeof copy.types;
interface Filters { query: string; category: string; type: SkillType }

const ALL = "all";
const initialFilters: Filters = { query: "", category: ALL, type: ALL };
const types = Object.entries(copy.types) as [SkillType, string][];
const practiceOrder: readonly SkillPractice[] = ["hands-on", "learning", "study"];
const practiceIcons: Record<SkillPractice, IconName> = { "hands-on": "code", learning: "brain", study: "book" };
const categoryIcons: Record<string, IconName> = { languages: "terminal", frontend: "monitor", backend: "cpu", databases: "database", "ai-ml": "spark", tools: "briefcase", fundamentals: "graph", learning: "rocket" };
const SEARCH_DELAY_MS = 180;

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

export function SkillsExplorer({ categories, leetCodeStats = null }: { categories: readonly SkillCategory[]; leetCodeStats?: LeetCodeStats | null }) {
  const [filters, setFilters] = useState(initialFilters);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [skill, setSkill] = useState<(SkillDetail & SkillItem) | null>(null);
  const opener = useDialogSource();
  const filterDialog = useRef<HTMLDialogElement>(null);
  const { root, remember } = useItemMotion<HTMLDivElement>();

  const change = useCallback((next: Partial<Filters>) => {
    remember();
    setFilters((current) => ({ ...current, ...next }));
  }, [remember]);

  useEffect(() => {
    const restore = () => {
      const saved = readFilters(categories);
      setQuery(saved.query);
      setFilters(saved);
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

  const groups = useMemo(() => categories
    .map((category) => ({ category, items: category.items.map((item) => ({ ...item, name: item.name.trim() })).filter((item) => item.name) }))
    .filter(({ items }) => items.length), [categories]);
  const shown = useMemo(() => groups.map(({ category, items }) => new Set(items.filter((item) => matches(item, category, filters)).map((item) => item.name))), [groups, filters]);
  // A group that leaves keeps the skills it had until it has faded.
  const [drawn, setDrawn] = useState({ shown, names: shown });
  if (drawn.shown !== shown) setDrawn({ shown, names: shown.map((names, index) => names.size ? names : drawn.names[index]) });
  const visible = groups.filter((_, index) => shown[index].size);
  const columns = groupColumns(visible.map(({ items }) => items.length));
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

    <div className={styles.summary}>
      <p role="status" aria-live="polite" aria-atomic="true"><RollingText>{copy.resultsLabel(count, total)}</RollingText></p>
      {filtered ? <button type="button" className="button button-text button--small m3-state" onClick={() => { triggerFeedback("toggle"); clearAll(); }}>{interfaceCopy.clearFilters}</button> : null}
      <p className={styles.legend}><Icon name="layers" />{copy.projectsLegend}</p>
    </div>

    <div id="skill-groups" className={styles.groups} ref={root}>
      {groups.map(({ category, items }, index) => {
        const off = (item: SkillItem) => !drawn.names[index].has(item.name);
        const place = visible.findIndex((group) => group.category === category);
        return (
          <section
            key={category.id}
            id={`skills-section-${category.id}`}
            className={styles.group}
            aria-labelledby={`skills-${category.id}-heading`}
            data-kind={items.some((item) => item.practice === "hands-on") ? "hands-on" : "learning"}
            style={{ "--columns": columns[place] ?? 12 } as CSSProperties}
            hidden={!shown[index].size}
            data-motion-item
            data-shape-scope="hover"
          >
            <span className={styles.ground} data-motion-item="ground" aria-hidden="true" />
            <header>
              <MorphingShape className={styles.shape} plain morphOnView="return" order={index % 4} shape="roundedSquare" hoverShape="cookie"><Icon name={categoryIcons[category.id] ?? "layers"} /></MorphingShape>
              <h2 id={`skills-${category.id}-heading`}>{category.name}</h2>
              <span className={styles.count} data-motion-item aria-hidden="true">{items.length}</span>
            </header>
            {practiceOrder.map((practice) => {
              const list = items.filter((item) => item.practice === practice);
              if (!list.length) return null;
              return (
                <div key={practice} data-practice={practice} hidden={list.every(off)} data-whole>
                  <h3 data-motion-item>{copy.practiceLabels[practice]}</h3>
                  <ul>
                    {list.map((item) => {
                      const detail = getSkillDetail(item.name, leetCodeStats);
                      const projects = detail?.projects.length ?? 0;
                      const name = <><Icon name={practiceIcons[practice]} />{item.name}{item.level ? <small>{` ${item.level}`}</small> : null}</>;
                      return (
                        <li key={item.name} hidden={off(item)} data-motion-item data-away={skill?.name === item.name || undefined}>
                          {detail && projects ? (
                            <button type="button" className="m3-chip" aria-haspopup="dialog" aria-label={[item.name, item.level, copy.projectsLabel(projects)].filter(Boolean).join(", ")} onClick={(event) => { opener.from(event.currentTarget); setSkill({ ...detail, ...item }); }}>
                              {name}<span className={styles.projects}>{" "}<Icon name="layers" />{projects}</span>
                            </button>
                          ) : <span className={styles.plain}>{name}</span>}
                        </li>
                      );
                    })}
                  </ul>
                  <span data-whole-end hidden />
                </div>
              );
            })}
            {category.note?.trim() ? <p className={styles.note} data-motion-item>{category.note}</p> : null}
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
