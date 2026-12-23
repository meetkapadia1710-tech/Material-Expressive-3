import { projectCategories } from "@/content/projects";
import type { Project, ProjectCategory, ProjectStatus } from "@/content/types";

export const ALL_PROJECTS = "__all__";
export const WITHOUT_VALUE = "__none__";
export const projectGroupOrder = ["featured", "more", "explorations"] as const;
export type ProjectGroup = (typeof projectGroupOrder)[number];
export interface ProjectFilters {
  query?: string;
  category: string;
  status: ProjectStatus | typeof ALL_PROJECTS | typeof WITHOUT_VALUE;
}

export function getProjectGroup(project: Project): ProjectGroup {
  if (project.status === "concept" || project.visibility === "review") return "explorations";
  // Featured work is the same here and on Home. A prototype in it says so on its label.
  if (project.featured) return "featured";
  return project.status === "prototype" ? "explorations" : "more";
}

export function filterProjects(entries: readonly Project[], filters: ProjectFilters): Project[] {
  return entries.filter((project) => {
    const categoryMatches = filters.category === ALL_PROJECTS || project.category === filters.category;
    const statusMatches = filters.status === ALL_PROJECTS || (filters.status === WITHOUT_VALUE ? project.status === null : project.status === filters.status);
    const query = filters.query?.trim().toLocaleLowerCase() ?? "";
    const searchable = [
      project.name,
      project.tagline,
      project.category,
      project.kind,
      ...(project.liveLinks?.map((link) => link.label) ?? []),
      ...(project.stack ?? []),
    ].filter(Boolean).join(" ").toLocaleLowerCase();
    return categoryMatches && statusMatches && searchable.includes(query);
  }).toSorted((a, b) => a.order - b.order);
}

export function groupProjects(entries: readonly Project[]): Record<ProjectGroup, Project[]> {
  const groups: Record<ProjectGroup, Project[]> = { featured: [], more: [], explorations: [] };
  for (const project of entries.toSorted((a, b) => a.order - b.order)) groups[getProjectGroup(project)].push(project);
  return groups;
}

export function getProjectCategories(entries: readonly Project[]): ProjectCategory[] {
  return projectCategories.filter((category) => entries.some((project) => project.category === category));
}

/** The category in an address. Older links carry the finer names the site used before. */
export function readProjectCategory(value: string | null, entries: readonly Project[]): string {
  return entries.find(({ category, kind }) => category === value || kind === value && value !== null)?.category ?? ALL_PROJECTS;
}
