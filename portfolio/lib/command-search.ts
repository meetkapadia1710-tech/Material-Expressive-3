import { interfaceCopy as copy } from "@/content/interface";
import { links } from "@/content/links";
import { homeCopy, navigation } from "@/content/profile";
import { getPublicProjects, hasProjectDetails, projectCatalogCopy } from "@/content/projects";
import { skillCategories } from "@/content/skills";
import type { Project } from "@/content/types";
import type { CodingSearchEntry } from "@/lib/coding-stats";

export type GroupName = "Recent" | "Pages" | "Skills" | "Projects" | "Actions";
export type CommandItem = {
  id: string;
  label: string;
  detail: string;
  group: GroupName;
  href?: string;
  external?: boolean;
  action?: "copy-email" | "toggle-theme" | "toggle-sound" | "toggle-haptics";
  searchText?: string;
  /** The project it is about, for its color and its form. */
  project?: Pick<Project, "slug" | "name" | "category" | "order" | "kind" | "status">;
  /** Only listed when something is typed. */
  queryOnly?: boolean;
};

export function getCommandItems(codingEntries: readonly CodingSearchEntry[] = []): CommandItem[] {
  const pages: CommandItem[] = navigation.map((page) => ({ id: `page:${page.href}`, label: page.label, detail: copy.command.page, group: "Pages", href: page.href }));
  // A skill can be in two categories. The first one counts.
  const skills = new Map<string, CommandItem>();
  for (const category of skillCategories) for (const skill of category.items) {
    if (skills.has(skill.name)) continue;
    skills.set(skill.name, { id: `skill:${category.id}:${skill.name}`, label: skill.name, detail: skill.level ?? category.name, group: "Skills", href: `/skills?q=${encodeURIComponent(skill.name)}`, queryOnly: true });
  }
  const statItems: CommandItem[] = codingEntries.map((entry) => ({
    id: entry.id,
    label: entry.label,
    detail: entry.detail,
    group: "Pages",
    href: entry.href,
    searchText: entry.searchText,
    queryOnly: true,
  }));
  const projectItems: CommandItem[] = getPublicProjects().map((project) => ({
    id: `project:${project.slug}`,
    label: project.name,
    detail: [project.category, project.status === "prototype" || project.status === "concept" ? projectCatalogCopy.statusLabels[project.status] : null].filter(Boolean).join(" · "),
    group: "Projects",
    project,
    queryOnly: !project.featured,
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
  return [...pages, ...skills.values(), ...statItems, ...projectItems, ...actions];
}

/** How far a text is from what was typed: 0 is a word that begins with it, null does not match. */
export function fuzzyScore(query: string, value: string) {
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

const typedGroups = ["Pages", "Skills", "Projects", "Actions"] as const;

export interface CommandGroup { group: GroupName; items: CommandItem[] }

/** What the search window shows: everything to choose from, or the best match and what else fits. */
export function searchCommands(items: readonly CommandItem[], query: string, recentIds: readonly string[]): { best: CommandItem | null; groups: CommandGroup[] } {
  const typed = Boolean(query.trim());
  const listed = (group: GroupName) => items.filter((item) => item.group === group);
  if (!typed) {
    const recent = recentIds.map((id) => items.find((item) => item.id === id)).filter((item) => item !== undefined);
    const groups: CommandGroup[] = [
      { group: "Pages", items: listed("Pages").filter((item) => !item.queryOnly) },
      { group: "Recent", items: recent.map((item) => ({ ...item, group: "Recent" as const })) },
      { group: "Projects", items: listed("Projects").filter((item) => !item.queryOnly) },
      { group: "Actions", items: listed("Actions") },
    ];
    return { best: null, groups: groups.filter((group) => group.items.length) };
  }
  const found = typedGroups.flatMap((group) => listed(group)
    .map((item) => ({ item, score: fuzzyScore(query, [item.label, item.detail, item.searchText ?? ""].join("\u0000")) }))
    .filter((result): result is { item: CommandItem; score: number } => result.score !== null)
    .sort((a, b) => a.score - b.score));
  // Among equals the first one stays: a page before a skill before a project before an action.
  const best = found.reduce<(typeof found)[number] | null>((first, next) => first && first.score <= next.score ? first : next, null)?.item ?? null;
  const groups = typedGroups.map((group) => ({ group, items: found.filter(({ item }) => item.group === group && item !== best).map(({ item }) => item) }));
  return { best, groups: groups.filter((group) => group.items.length) };
}
