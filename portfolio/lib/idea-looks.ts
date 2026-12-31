import type { IconName } from "@/components/icon";
import type { TileColor } from "@/components/ui/color-tile";
import type { Project } from "@/content/types";
import { projectIcon } from "./project-identity";
import type { MaterialShapeName } from "./shapes/material-shapes";

export interface IdeaLook { color: TileColor; form: MaterialShapeName; change: MaterialShapeName; icon: IconName }

const icons: Record<string, IconName> = {
  agrisetu: "sun", nexshell: "terminal", "academic-ai-optimizer": "brain", "flight-booking-frontend": "send", gobooking: "calendar",
  "coastal-blue-carbon": "chart", "hydrogen-ecosystem-map": "map", "green-hydrogen-credits": "card", "robustvision-privacy-lens": "shield",
  "peer-skill-swap": "people", "pocket-noticeboard": "file", "receipt-scanner": "camera",
};
/** Prototypes are tiles with a form in the corner, concepts are forms with their name on it: those need room in the middle. */
const tiles: readonly Omit<IdeaLook, "icon">[] = [
  { color: "secondary", form: "sunny", change: "cookie7" },
  { color: "primary", form: "cookie12", change: "flower" },
  { color: "tertiary-soft", form: "cookie4", change: "clover4" },
  { color: "primary-soft", form: "clover8", change: "cookie6" },
  { color: "tertiary", form: "cookie7", change: "sunny" },
];
const ideas: readonly Omit<IdeaLook, "icon" | "color">[] = [
  { form: "cookie12", change: "flower" }, { form: "cookie9", change: "sunny" }, { form: "gem", change: "cookie6" }, { form: "cookie7", change: "clover8" },
  { form: "cookie4", change: "clover4" }, { form: "cookie6", change: "gem" },
];
const quiet: readonly TileColor[] = ["primary-soft", "tertiary-soft", "secondary"];

/** `index` is its place in the list. A filter does not change how it looks. */
export function ideaLook(project: Pick<Project, "slug" | "kind" | "status">, index: number): IdeaLook {
  const icon = icons[project.slug] ?? projectIcon(project);
  if (project.status === "prototype") return { ...tiles[index % tiles.length], icon };
  return { ...ideas[index % ideas.length], color: quiet[index % quiet.length], icon };
}
/** The page needs their outlines. */
export const ideaForms = [...tiles, ...ideas].map(({ form }) => form);

/** How many of six columns each of so many tiles takes: pairs, and one row of three when the number is odd. */
export const tileColumns = (count: number): number[] => Array.from({ length: count }, (_, index) => count === 1 ? 6 : count % 2 && index >= count - 3 ? 2 : 3);
