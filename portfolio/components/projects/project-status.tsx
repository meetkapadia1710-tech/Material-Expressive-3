import { Icon } from "@/components/icon";
import { projectCatalogCopy } from "@/content/projects";
import type { ProjectStatus as Status } from "@/content/types";
import { statusIcons } from "@/lib/project-identity";

/** How far along a project is, in an icon and words. */
export function ProjectStatus({ status, className = "" }: { status: Status; className?: string }) {
  // A prototype can sit among finished work, so its label has a color of its own.
  return <span className={`m3-tag m3-tag--inset ${status === "prototype" ? "m3-tag--tertiary " : ""}${className}`.trim()}><Icon name={statusIcons[status]} filled />{projectCatalogCopy.statusLabels[status]}</span>;
}
