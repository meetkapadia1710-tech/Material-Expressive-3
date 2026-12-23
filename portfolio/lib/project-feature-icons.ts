import type { IconName } from "@/components/icon";
import type { Project } from "@/content/types";

/** One icon per feature, in the order of the project's `features`. A test keeps the two lists the same length. */
export const featureIcons: Partial<Record<string, readonly IconName[]>> = {
  repograde: ["chart", "file", "link", "github"],
  hindsight: ["camera", "search", "clock", "shield"],
  playhub: ["calendar", "card", "map", "people"],
  "bd-buildcon-bhumi-developers": ["filter", "image", "home", "phone"],
  "api-traffic-optimizer": ["key", "graph", "shield", "chart"],
  learnflex: ["book", "calendar", "zap", "trophy"],
  "mann-beauty-studio": ["gift", "people", "clock", "download"],
  wanderstay: ["home", "user", "chat", "card"],
  meetos: ["monitor", "layers", "briefcase", "terminal", "phone"],
};

export function featureIcon(project: Project, index: number): IconName {
  return featureIcons[project.slug]?.[index] ?? "check";
}
