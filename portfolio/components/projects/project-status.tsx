import { Icon } from "@/components/icon";
import { projectCatalogCopy } from "@/content/projects";
import type { ProjectStatus as Status } from "@/content/types";
import { statusIcons } from "@/lib/project-identity";

/** How far along a project is, in an icon and words. */
export function ProjectStatus({ status, className = "" }: { status: Status; className?: string }) {
  return <span className={`m3-tag m3-tag--outline ${className}`.trim()}><Icon name={statusIcons[status]} />{projectCatalogCopy.statusLabels[status]}</span>;
}
