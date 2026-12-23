import type { IconName } from "@/components/icon";
import type { Project, ProjectStatus } from "@/content/types";
import type { ShapeName } from "./shapes/rounded-polygons";

const shapes: readonly ShapeName[] = ["cookie", "circle", "clover", "roundedSquare", "diamond"];

/** Each project keeps one shape everywhere: Home, the catalog and its own page. */
export function projectShape(project: Pick<Project, "order">): ShapeName {
  return shapes[(project.order - 1) % shapes.length];
}

export const statusIcons: Record<ProjectStatus, IconName> = {
  shipped: "check",
  "in-progress": "clock",
  prototype: "flask",
  concept: "lightbulb",
};

const categoryIcons: Record<string, IconName> = {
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

/** What the project is about, or how far along it is when it has no category. */
export function projectIcon(project: Pick<Project, "category" | "status">): IconName {
  return (project.category && categoryIcons[project.category]) || (project.status ? statusIcons[project.status] : "layers");
}
