import type { Project } from "@/content/types";
import type { profile } from "@/content/profile";
import type { LeetCodeStats } from "./leetcode";
import { getProjectLiveLinks } from "./project-media";

export type HomeStat = {
  id: "leetcode" | "projects" | "cgpa";
  value: string;
  label: string;
  detail: string;
};

/** The key numbers on Home. A number without data behind it is left out. */
export function getHomeStats({ projects, leetCodeStats, education }: {
  projects: readonly Project[];
  leetCodeStats: LeetCodeStats | null;
  education: typeof profile.education;
}): HomeStat[] {
  const stats: HomeStat[] = [];
  if (leetCodeStats) {
    const { easy, medium, hard } = leetCodeStats;
    stats.push({
      id: "leetcode",
      value: leetCodeStats.totalDisplay,
      label: "LeetCode Problems",
      detail: `${easy.count} Easy · ${medium.count} Med · ${hard.count} Hard`,
    });
  }
  if (projects.length) {
    const live = projects.filter((project) => getProjectLiveLinks(project).length).length;
    const source = projects.filter((project) => project.repoUrl).length;
    stats.push({
      id: "projects",
      value: String(projects.length),
      label: "Selected Projects",
      detail: [live && `${live} live`, source && `${source} with source code`].filter(Boolean).join(" · "),
    });
  }
  if (education.cgpa !== null) {
    stats.push({
      id: "cgpa",
      value: String(education.cgpa),
      label: `CGPA${education.cgpaScale !== null ? ` out of ${education.cgpaScale}` : ""} · ${education.degree}`,
      detail: `${education.institution} (${education.startYear}–${education.endYear})`,
    });
  }
  return stats;
}
