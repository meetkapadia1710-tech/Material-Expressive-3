"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { useItemMotion } from "@/components/motion/use-item-motion";
import { useTurningForms } from "@/components/motion/use-turning-forms";
import { FilterSheet } from "@/components/shell/filter-sheet";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterChip } from "@/components/ui/filter-chip";
import { IconButton } from "@/components/ui/icon-button";
import { MaterialSelect } from "@/components/ui/material-select";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { RollingText } from "@/components/ui/rolling-text";
import { SearchField } from "@/components/ui/search-field";
import { interfaceCopy } from "@/content/interface";
import { projectCatalogCopy as copy } from "@/content/projects";
import type { Project } from "@/content/types";
import { useDialogSource } from "@/lib/grow-from-source";
import { ALL_PROJECTS, WITHOUT_VALUE, filterProjects, getProjectCategories, groupProjects, projectGroupOrder, readProjectCategory, type ProjectFilters } from "@/lib/project-catalog";
import { tileColumns } from "@/lib/idea-looks";
import { posterRows } from "@/lib/project-grid";
import { statusIcons } from "@/lib/project-identity";
import { showDialog } from "@/lib/show-dialog";
import { triggerFeedback } from "@/lib/sound-engine";
import { CatalogCard } from "./catalog-card";
import { ConceptForm, PrototypeTile } from "./idea-tiles";
import ideaStyles from "./idea-tiles.module.css";
import { ProjectPoster } from "./project-poster";
import { ProjectPreview } from "./project-preview";
import styles from "./project-catalog.module.css";

const initialFilters: ProjectFilters = { category: ALL_PROJECTS, status: ALL_PROJECTS, query: "" };
const statusValues: readonly string[] = [...Object.keys(copy.statusLabels), WITHOUT_VALUE];
const explorationStatuses = ["prototype", "concept"] as const;
const SEARCH_DELAY_MS = 180;

function readFilters(entries: readonly Project[]): ProjectFilters {
  const params = new URLSearchParams(location.search);
  const status = params.get("status") ?? "";
  return {
    category: readProjectCategory(params.get("category"), entries),
    status: statusValues.includes(status) ? status as ProjectFilters["status"] : ALL_PROJECTS,
    query: params.get("q") ?? "",
  };
}

export function ProjectCatalog({ entries }: { entries: readonly Project[] }) {
  const [filters, setFilters] = useState<ProjectFilters>(initialFilters);
  const [query, setQuery] = useState("");
  // Filtering changes the height of every group, so the size estimates stop being true.
  const [touched, setTouched] = useState(false);
  const [preview, setPreview] = useState<Project | null>(null);
  const previewSource = useDialogSource();
  const filterDialog = useRef<HTMLDialogElement>(null);
  const { root: results, remember: rememberPlaces } = useItemMotion<HTMLDivElement>();

  const concepts = useRef<HTMLUListElement>(null);
  useTurningForms(concepts);
  const posters = useRef<HTMLDivElement>(null);
  useTurningForms(posters);

  const change = useCallback((next: Partial<ProjectFilters>) => {
    rememberPlaces();
    setTouched(true);
    setFilters((current) => ({ ...current, ...next }));
  }, [rememberPlaces]);

  // Before the first frame, so the way back to a filtered list ends on the right cards.
  useLayoutEffect(() => {
    const restore = () => {
      const saved = readFilters(entries);
      setQuery(saved.query ?? "");
      // Without filters in the address the list is right as it is. A new state would make React
      // go over it a second time while the screen stands still.
      setFilters((current) => current === initialFilters && !location.search ? current : saved);
      setTouched((before) => before || Boolean(location.search));
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [entries]);
  useEffect(() => {
    if (query === filters.query) return;
    const timer = setTimeout(() => change({ query }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, filters.query, change]);
  useEffect(() => {
    // The address is not read yet, or has nothing to say.
    if (filters === initialFilters) return;
    const url = new URL(location.href);
    for (const [key, value] of [["q", filters.query], ["category", filters.category], ["status", filters.status]] as const) {
      if (!value || value === ALL_PROJECTS) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    history.replaceState(history.state, "", url);
  }, [filters]);

  const clearAll = () => { setQuery(""); change(initialFilters); };
  const openPreview = useCallback((project: Project, pressed: HTMLElement) => {
    previewSource.from(pressed.closest("[data-motion-item]"));
    setPreview(project);
  }, [previewSource]);
  const closePreview = useCallback(() => setPreview(null), []);

  const groups = useMemo(() => groupProjects(entries), [entries]);
  const categoryOptions = useMemo(() => [
    { value: ALL_PROJECTS, label: copy.filters.allCategories },
    ...getProjectCategories(entries).map((category) => ({ value: category, label: category })),
  ], [entries]);
  // A status that no project has is not offered, unless the address asks for it.
  const statusOptions = [
    { value: ALL_PROJECTS, label: copy.filters.allStatuses },
    ...Object.entries(copy.statusLabels).filter(([status]) => status === filters.status || entries.some((project) => project.status === status)).map(([value, label]) => ({ value, label })),
    ...(entries.some((project) => project.status === null) ? [{ value: WITHOUT_VALUE, label: copy.filters.noStatus }] : []),
  ];

  const visible = new Set(filterProjects(entries, filters).map((project) => project.slug));
  const shown = (projects: readonly Project[]) => projects.some((project) => visible.has(project.slug));
  const visibleGroups = projectGroupOrder.filter((group) => shown(groups[group]));
  const featured = groups.featured.filter((project) => visible.has(project.slug));
  const rows = posterRows(featured.length);
  const applied = [
    { key: "category", value: filters.category, options: categoryOptions },
    { key: "status", value: filters.status, options: statusOptions },
  ].filter(({ value }) => value !== ALL_PROJECTS);
  const filtered = Boolean(query) || applied.length > 0;

  const statusChips = statusOptions.map(({ value, label }) => (
    <FilterChip key={value} selected={filters.status === value} onClick={() => { triggerFeedback("toggle"); change({ status: value as ProjectFilters["status"] }); }}>{label}</FilterChip>
  ));

  return <>
    <div className={styles.toolbar} role="search" aria-label={copy.filters.label}>
      <div className={styles.searchRow}>
        <SearchField id="project-search" label={interfaceCopy.search} value={query} onChange={setQuery} controls="project-results" />
        <span className={`m3-badged ${styles.compactFilters}`}>
          <IconButton icon="filter" variant="tonal" size="medium" aria-haspopup="dialog" aria-label={applied.length ? `Filters, ${applied.length} active` : "Filters"} onClick={() => { triggerFeedback("sheet"); if (filterDialog.current) showDialog(filterDialog.current); }} />
          {applied.length ? <span className="m3-badge" aria-hidden="true">{applied.length}</span> : null}
        </span>
      </div>
      <div className={styles.filterRow}>
        <MaterialSelect id="project-category" label={copy.filters.category} value={filters.category} onChange={(category) => change({ category })} options={categoryOptions} controls="project-results" />
        <ScrollFade className={styles.statusChips} role="group" aria-label={copy.filters.status} data-whole>{statusChips}<span data-whole-end hidden /></ScrollFade>
      </div>
      {applied.length ? (
        <ScrollFade className={styles.appliedFilters}>
          {applied.map(({ key, value, options }) => {
            const label = options.find((option) => option.value === value)?.label ?? value;
            return <FilterChip key={key} aria-label={`Remove filter: ${label}`} onClick={() => { triggerFeedback("toggle"); change({ [key]: ALL_PROJECTS }); }}>{label}<Icon name="close" /></FilterChip>;
          })}
        </ScrollFade>
      ) : null}
    </div>
    <FilterSheet dialogRef={filterDialog} count={visible.size} canClear={filtered} onClear={clearAll}>
      <fieldset><legend>{copy.filters.category}</legend>
        {categoryOptions.map(({ value, label }) => <FilterChip key={value} selected={filters.category === value} onClick={() => { triggerFeedback("toggle"); change({ category: value }); }}>{label}</FilterChip>)}
      </fieldset>
      <fieldset><legend>{copy.filters.status}</legend>{statusChips}</fieldset>
    </FilterSheet>

    <div className={styles.summaryRow} data-whole>
      <p role="status" aria-live="polite" aria-atomic="true"><RollingText>{copy.resultsLabel(visible.size, entries.length)}</RollingText></p>
      {filtered ? <button type="button" className="button button-text button--small m3-state" onClick={() => { triggerFeedback("toggle"); clearAll(); }}>{copy.filters.clear}</button> : null}
      {visibleGroups.length ? (
        <ScrollFade as="nav" className={styles.groupLinks} aria-label={copy.groupNavigationLabel}>
          {visibleGroups.map((group) => <a key={group} className="button button-text button--small m3-state" href={`#projects-${group}`}>{copy.groups[group].title}<Icon name="chevron-down" /></a>)}
        </ScrollFade>
      ) : null}
      <span data-whole-end hidden />
    </div>

    <div id="project-results" className={styles.results} ref={results} data-catalog-filtered={touched || undefined}>
      {projectGroupOrder.map((group) => (
        <section key={group} id={`projects-${group}`} className={`${styles.group} ${styles[`group-${group}`]}`} data-later={group === "featured" || touched ? undefined : ""} aria-labelledby={`projects-${group}-heading`} hidden={!visibleGroups.includes(group)}>
          <header className={styles.groupHeader} data-motion-item>
            <h2 id={`projects-${group}-heading`}>{copy.groups[group].title}</h2>
            <p>{copy.groups[group].description}</p>
          </header>
          {group === "explorations" ? (
            <div className={styles.explorations}>
              {explorationStatuses.map((status) => {
                const projects = groups[group].filter((project) => project.status === status);
                const seen = projects.filter((project) => visible.has(project.slug));
                const columns = tileColumns(seen.length);
                return (
                  <section key={status} aria-labelledby={`projects-${status}-heading`} hidden={!shown(projects)}>
                    <header data-motion-item>
                      <h3 id={`projects-${status}-heading`}><Icon name={statusIcons[status]} filled />{copy.explorationLabels[status]}</h3>
                      <p>{status === "concept" ? copy.conceptNote : copy.prototypeNote}</p>
                    </header>
                    {status === "prototype" ? (
                      <ul className={`tiles ${ideaStyles.prototypes}`}>{projects.map((project, index) => <PrototypeTile key={project.slug} project={project} index={index} columns={columns[seen.indexOf(project)] ?? 3} hidden={!visible.has(project.slug)} onPreview={openPreview} />)}</ul>
                    ) : (
                      <ul ref={concepts} className={ideaStyles.concepts}>{projects.map((project, index) => <ConceptForm key={project.slug} project={project} index={index} hidden={!visible.has(project.slug)} onPreview={openPreview} />)}</ul>
                    )}
                  </section>
                );
              })}
            </div>
          ) : group === "featured" ? (
            <div ref={posters} className={styles.posters}>
              {groups.featured.map((project, index) => {
                const place = featured.indexOf(project);
                return <ProjectPoster key={project.slug} project={project} wide={rows[place] === "wide"} strong={index % 2 === 0} place={`${place + 1} / ${featured.length}`} first={index === 0} hidden={place < 0} later={index > 0 && !touched} onPreview={openPreview} />;
              })}
            </div>
          ) : (
            <div className={styles.grid}>
              {groups.more.map((project) => <CatalogCard key={project.slug} project={project} hidden={!visible.has(project.slug)} onPreview={openPreview} />)}
            </div>
          )}
        </section>
      ))}
      {visible.size ? null : (
        <EmptyState icon="search" title={interfaceCopy.emptyTitle} text={interfaceCopy.emptyDescription}>
          <button type="button" className="button button-primary button--medium m3-state" onClick={clearAll}>{interfaceCopy.clearFilters}</button>
        </EmptyState>
      )}
    </div>
    <ProjectPreview project={preview} source={previewSource} onClose={closePreview} />
  </>;
}
