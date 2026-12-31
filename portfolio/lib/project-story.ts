import type { IconName } from "@/components/icon";
import type { Project } from "@/content/types";
import { projectIcon } from "./project-identity";
import type { MaterialShapeName } from "./shapes/material-shapes";

/** What each problem is about. */
const problemIcons: Partial<Record<string, IconName>> = {
  repograde: "file", hindsight: "search", playhub: "calendar", "bd-buildcon-bhumi-developers": "briefcase",
  "api-traffic-optimizer": "graph", learnflex: "book", meetos: "monitor",
};
export const problemIcon = (project: Project) => problemIcons[project.slug] ?? projectIcon(project);

/** The forms of the story. None of them is one of the features' or a project's own: every outline is on the page once. */
export const STORY_FORMS = { problem: "ghostish", role: "slanted", status: "softBurst" } as const satisfies Record<string, MaterialShapeName>;

/** The first sentence leads. The rest supports it. */
export function splitLead(text: string): { lead: string; rest: string | null } {
  const [, lead, rest] = text.match(/^(.+?[.!?])\s+(\S.*)$/s) ?? [];
  return lead ? { lead, rest } : { lead: text, rest: null };
}

/** How large a lead can be. */
export const leadSize = (lead: string) => lead.length <= 40 ? "large" : lead.length <= 80 ? "medium" : "small";

/** Twice as many letters need twice the room, so each is smaller by the root of that. `usual` letters have size 1. */
export const fitText = (letters: number, usual: number, most = 1.2) => Number(Math.min(most, Math.sqrt(usual / Math.max(1, letters))).toFixed(3));
