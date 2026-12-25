import type { Project } from "@/content/types";
import type { profile } from "@/content/profile";
import type { LeetCodeStats } from "./leetcode";
import { getProjectLiveLinks } from "./project-media";

/** A number, the words beside it, and what only screen readers hear, because it does not fit. */
export type HomeStat = { value: string; label: string; detail: string; levels?: readonly (readonly [name: string, count: number])[] };

/** The key numbers on Home. One without data behind it is null, and its widget is left out. */
export function getHomeStats({ projects, leetCodeStats, contributions, education }: {
  projects: readonly Project[];
  leetCodeStats: LeetCodeStats | null;
  /** On GitHub, in the last year. */
  contributions: number | null;
  education: typeof profile.education;
}) {
  const live = projects.filter((project) => getProjectLiveLinks(project).length).length;
  const source = projects.filter((project) => project.repoUrl).length;
  return {
    cgpa: education.cgpa === null ? null : {
      value: String(education.cgpa),
      label: `CGPA${education.cgpaScale === null ? "" : ` out of ${education.cgpaScale}`} · ${education.degree}`,
      detail: `${education.institution} (${education.startYear}–${education.endYear})`,
    },
    leetcode: leetCodeStats && {
      value: leetCodeStats.totalDisplay,
      label: "LeetCode problems",
      detail: "",
      levels: [["Easy", leetCodeStats.easy.count], ["Medium", leetCodeStats.medium.count], ["Hard", leetCodeStats.hard.count]],
    },
    github: contributions === null ? null : {
      value: contributions.toLocaleString("en-US"),
      label: "contributions in the last year",
      detail: "on GitHub",
    },
    projects: !projects.length ? null : {
      value: String(projects.length),
      label: "projects",
      detail: [live && `${live} live`, source && `${source} with source code`].filter(Boolean).join(" · "),
    },
  } satisfies Record<string, HomeStat | null>;
}
