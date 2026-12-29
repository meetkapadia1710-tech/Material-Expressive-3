import type { IconName } from "@/components/icon";
import type { Project, ProjectStatus } from "@/content/types";
import type { MaterialShapeName } from "./shapes/material-shapes";
import type { ShapeName } from "./shapes/rounded-polygons";

const shapes: readonly ShapeName[] = ["cookie", "circle", "clover", "roundedSquare", "diamond"];

/** Each project keeps one shape everywhere: Home, the catalog and its own page. */
export function projectShape(project: Pick<Project, "order">): ShapeName {
  return shapes[(project.order - 1) % shapes.length];
}

/** The same shape where it is as large as the page: the form from Material's library that is most like it, and what that turns into under the mouse. */
const forms: Record<ShapeName, { form: MaterialShapeName; change: MaterialShapeName }> = {
  cookie: { form: "cookie9", change: "sunny" },
  circle: { form: "cookie12", change: "flower" },
  clover: { form: "clover4", change: "cookie4" },
  roundedSquare: { form: "cookie4", change: "clover4" },
  diamond: { form: "puffyDiamond", change: "gem" },
  scalloped: { form: "sunny", change: "cookie9" },
  blob: { form: "cookie7", change: "flower" },
};
export const projectForm = (project: Pick<Project, "order">) => forms[projectShape(project)];

export const statusIcons: Record<ProjectStatus, IconName> = {
  shipped: "check",
  "in-progress": "clock",
  prototype: "flask",
  concept: "lightbulb",
};

const kindIcons: Record<string, IconName> = {
  "Developer tooling": "code",
  "Local AI": "brain",
  "Sports booking": "calendar",
  "Corporate websites": "briefcase",
  "Backend optimization": "zap",
  "DBMS project": "database",
  "Progressive web app": "phone",
  "Learning project": "book",
  "Interactive portfolio": "monitor",
};

/** What the project is, or how far along it is when that is not known. */
export function projectIcon(project: Pick<Project, "kind" | "status">): IconName {
  return (project.kind && kindIcons[project.kind]) || (project.status ? statusIcons[project.status] : "layers");
}
