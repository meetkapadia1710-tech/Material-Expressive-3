import type { IconName } from "@/components/icon";
import type { Project } from "@/content/types";
import type { MaterialShapeName } from "./shapes/material-shapes";

/** One icon per feature, in the order of the project's `features`. A test keeps the two lists the same length. */
export const featureIcons: Partial<Record<string, readonly IconName[]>> = {
  repograde: ["chart", "file", "search", "link", "github"],
  hindsight: ["camera", "search", "clock", "chat", "shield"],
  playhub: ["calendar", "link", "map", "phone", "people"],
  "bd-buildcon-bhumi-developers": ["layers", "image", "home", "download", "phone"],
  "api-traffic-optimizer": ["key", "graph", "shield", "chart"],
  learnflex: ["book", "clock", "calendar", "zap", "trophy"],
  "mann-beauty-studio": ["gift", "people", "clock", "download"],
  wanderstay: ["home", "user", "chat", "card"],
  meetos: ["monitor", "layers", "briefcase", "terminal", "phone"],
};

export function featureIcon(project: Project, index: number): IconName {
  return featureIcons[project.slug]?.[index] ?? "check";
}

/** The forms behind the icons, in turn: next to each other no two are alike. */
const forms: readonly MaterialShapeName[] = ["cookie7", "pentagon", "clover8", "verySunny", "gem"];
export const featureForm = (index: number) => forms[index % forms.length];
