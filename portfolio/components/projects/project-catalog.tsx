"use client";

import { FilterSheet, filterChipClass } from "@/components/shell/filter-sheet";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { interfaceCopy as copy } from "@/content/interface";
import { projectCatalogCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { ALL_PROJECTS, WITHOUT_VALUE, filterProjects, getProjectCategories, groupProjects, projectGroupOrder, type ProjectFilters } from "@/lib/project-catalog";
import { Icon } from "@/components/icon";
import { CatalogCard } from "./catalog-card";
import { ExpandableProjectModal } from "@/components/ui/expandable-card";
import { MaterialSelect } from "@/components/ui/material-select";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { triggerFeedback } from "@/lib/sound-engine";
import styles from "./project-catalog.module.css";

const initialFilters: ProjectFilters = { category: ALL_PROJECTS, status: ALL_PROJECTS };

export function ProjectCatalog({ entries, accentStyles = {} }: { entries: readonly Project[]; accentStyles?: Record<string, CSSProperties> }) {
  const [filters, setFilters] = useState<ProjectFilters>(initialFilters);
  const [preview, setPreview] = useState<{ project: Project; trigger: HTMLButtonElement } | null>(null);
  const openPreview = useCallback((project: Project, trigger: HTMLButtonElement) => {
    setPreview({ project, trigger });
  }, []);
  const filterDialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const restore = () => { const params = new URLSearchParams(location.search); const status = params.get("status"); setQuery(params.get("q") ?? ""); setFilters({ category: params.get("category") || ALL_PROJECTS, status: ["shipped", "in-progress", "prototype", "concept", WITHOUT_VALUE].includes(status ?? "") ? status as ProjectFilters["status"] : ALL_PROJECTS, query: params.get("q") ?? "" }); setReady(true); };
    restore(); window.addEventListener("popstate", restore); return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => { if (!ready) return; const timer = setTimeout(() => setFilters((current) => ({ ...current, query })), 180); return () => clearTimeout(timer); }, [query, ready]);
  useEffect(() => { if (!ready) return; const url = new URL(location.href); for (const [key, value] of [["q", filters.query ?? ""], ["category", filters.category], ["status", filters.status]]) { if (!value || value === ALL_PROJECTS) url.searchParams.delete(key); else url.searchParams.set(key, value); } history.replaceState(history.state, "", url); }, [filters, ready]);
  const clearAll = () => { setQuery(""); setFilters(initialFilters); };
  const visible = filterProjects(entries, filters);
  const groups = groupProjects(visible);
  const categories = getProjectCategories(entries);
  const filtered = Boolean(query) || filters.category !== ALL_PROJECTS || filters.status !== ALL_PROJECTS;

  const categoryOptions = [
    { value: ALL_PROJECTS, label: projectCatalogCopy.filters.allCategories },
    ...categories.map((category) => ({ value: category, label: category })),
    ...(entries.some((project) => project.category === null)
      ? [{ value: WITHOUT_VALUE, label: projectCatalogCopy.filters.noCategory }]
      : []),
  ];

  const statusOptions = [
    { value: ALL_PROJECTS, label: projectCatalogCopy.filters.allStatuses },
    ...Object.entries(projectCatalogCopy.statusLabels).map(([status, label]) => ({
      value: status,
      label,
    })),
    ...(entries.some((project) => project.status === null)
      ? [{ value: WITHOUT_VALUE, label: projectCatalogCopy.filters.noStatus }]
      : []),
  ];

  const activeCount = Number(filters.category !== ALL_PROJECTS) + Number(filters.status !== ALL_PROJECTS);
  const filterFields = (suffix = "") => <>
        <div className={styles.filterField}>
          <MaterialSelect
            id={`project-category${suffix}`}
            label={projectCatalogCopy.filters.category}
            value={filters.category}
            onChange={(category) => setFilters((current) => ({ ...current, category }))}
            options={categoryOptions}
            ariaControls="project-results"
          />
        </div>
        <div className={styles.filterField}>
          <MaterialSelect
            id={`project-status${suffix}`}
            label={projectCatalogCopy.filters.status}
            value={filters.status}
            onChange={(status) => setFilters((current) => ({ ...current, status: status as ProjectFilters["status"] }))}
            options={statusOptions}
            ariaControls="project-results"
          />
        </div>
    <button className={styles.clearButton} type="button" disabled={!filtered} onClick={clearAll}>{projectCatalogCopy.filters.clear}</button>
  </>;

  return <>
    <div className={styles.filterPanel} role="group" aria-label={projectCatalogCopy.filters.label}>
      <div className={styles.selectFields}>
        <div className={styles.filterField}>
          <label htmlFor="project-search">{copy.search}</label>
          <div className={styles.searchWrapper}>
            <input
              id="project-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-controls="project-results"
              placeholder="Search builds, tech, keywords..."
            />
            {query ? (
              <button
                type="button"
                className={styles.searchClearBtn}
                onClick={() => {
                  setQuery("");
                  setFilters((current) => ({ ...current, query: "" }));
                }}
                aria-label={copy.clearSearch}
              >
                ×
              </button>
            ) : null}
          </div>
        </div>
        <div className={styles.desktopFilters}>{filterFields()}</div>
      </div>
      <button className={styles.filtersTrigger} type="button" aria-haspopup="dialog" onClick={() => { triggerFeedback("sheet"); filterDialog.current?.showModal(); }}>
        Filters {activeCount > 0 && <span aria-label={`${activeCount} active filters`}>{activeCount}</span>}
      </button>
    </div>
    <FilterSheet dialogRef={filterDialog} count={visible.length} canClear={filtered} onClear={clearAll}>
        <fieldset><legend>{projectCatalogCopy.filters.category}</legend>
          {categoryOptions.map(({ value, label }) => <button key={value} type="button" className={filterChipClass} aria-pressed={filters.category === value} onClick={() => { triggerFeedback("toggle"); setFilters(previous => ({ ...previous, category: value })); }}>{label}</button>)}
        </fieldset>
        <fieldset><legend>{projectCatalogCopy.filters.status}</legend>
          {statusOptions.map(({ value, label }) => <button key={value} type="button" className={filterChipClass} aria-pressed={filters.status === value} onClick={() => { triggerFeedback("toggle"); setFilters(previous => ({ ...previous, status: value as ProjectFilters["status"] })); }}>{label}</button>)}
        </fieldset>
    </FilterSheet>

    {/* Quick Status Pill Bar */}
    <ScrollFade className={styles.quickChips} hideScrollbar role="toolbar" aria-label="Quick status filter chips">
      <button
        type="button"
        aria-pressed={filters.status === ALL_PROJECTS}
        className={`${styles.chip} ${filters.status === ALL_PROJECTS ? styles.chipActive : ""}`}
        onClick={() => { triggerFeedback("toggle"); setFilters((prev) => ({ ...prev, status: ALL_PROJECTS })); }}
      >
        All Statuses
      </button>
      {Object.entries(projectCatalogCopy.statusLabels).map(([status, label]) => (
        <button
          key={status}
          type="button"
          aria-pressed={filters.status === status}
          className={`${styles.chip} ${filters.status === status ? styles.chipActive : ""}`}
          onClick={() => { triggerFeedback("toggle"); setFilters((prev) => ({ ...prev, status: status as ProjectFilters["status"] })); }}
        >
          {label}
        </button>
      ))}
    </ScrollFade>

    <div className={styles.resultSummary}>
      <p role="status" aria-live="polite" aria-atomic="true">{projectCatalogCopy.resultsLabel(visible.length, entries.length)}</p>
      {activeCount > 0 && <ScrollFade className={styles.appliedFilters} hideScrollbar>
        {filters.category !== ALL_PROJECTS && <button className={styles.chip} type="button" onClick={() => { triggerFeedback("toggle"); setFilters(previous => ({ ...previous, category: ALL_PROJECTS })); }}>Remove {categoryOptions.find(option => option.value === filters.category)?.label} ×</button>}
        {filters.status !== ALL_PROJECTS && <button className={styles.chip} type="button" onClick={() => { triggerFeedback("toggle"); setFilters(previous => ({ ...previous, status: ALL_PROJECTS })); }}>Remove {statusOptions.find(option => option.value === filters.status)?.label} ×</button>}
      </ScrollFade>}
      {visible.length ? <ScrollFade as="nav" className={styles.groupNavigation} hideScrollbar aria-label={projectCatalogCopy.groupNavigationLabel}>{projectGroupOrder.filter((group) => groups[group].length).map((group) => <a key={group} href={`#projects-${group}`}>{projectCatalogCopy.groups[group].title}<span aria-hidden="true">↘</span></a>)}</ScrollFade> : null}
      {visible.length > 0 && <details className={styles.groupMenu}><summary>{projectCatalogCopy.groupNavigationLabel}</summary>{projectGroupOrder.filter(group => groups[group].length).map(group => <a key={group} href={`#projects-${group}`} onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open"); }}>{projectCatalogCopy.groups[group].title}</a>)}</details>}
    </div>

    <div id="project-results">
      {visible.length ? projectGroupOrder.map((group) => groups[group].length ? <section className={styles.projectGroup} key={group} id={`projects-${group}`} data-catalog-filtered={filtered || undefined} aria-labelledby={`projects-${group}-heading`}>
        <header className={styles.groupHeader}><div><h2 id={`projects-${group}-heading`}>{projectCatalogCopy.groups[group].title}</h2><p>{projectCatalogCopy.groups[group].description}</p></div><span className={styles.groupCount}>{projectCatalogCopy.groupCountLabel(groups[group].length)}</span></header>
        <div className={`${styles.grid}${group === "explorations" ? ` ${styles.ideaGrid}` : ""}`}>{groups[group].map((project, index) => <CatalogCard key={project.slug} project={project} accentStyle={accentStyles[project.slug]} priority={group === "featured" && index === 0} onExpand={openPreview} />)}</div>
      </section> : null) : <div className={styles.empty}><Icon name="spark" /><h2>{copy.emptyTitle}</h2><p>{copy.emptyDescription}</p><button type="button" className="button button-primary" onClick={clearAll}>{copy.clearFilters}</button></div>}
    </div>
    <ExpandableProjectModal
      project={preview?.project ?? null}
      trigger={preview?.trigger ?? null}
      onClose={() => setPreview(null)}
    />
  </>;
}
