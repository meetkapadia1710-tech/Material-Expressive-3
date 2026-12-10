import type { Project, ProjectLiveLink, ProjectMedia } from "@/content/types";
import { projectDetailCopy } from "@/content/projects";

export function getPrimaryDesktopMedia(project: Project): ProjectMedia | null {
  if (!project.media?.length) return null;
  const images = project.media.filter((item) => item.kind === "image");
  if (!images.length) return null;
  return images.find((item) => (item.viewport ?? "desktop") === "desktop") ?? images[0];
}

export function getProjectLiveLinks(project: Project): readonly ProjectLiveLink[] {
  if (project.liveLinks?.length) {
    return project.liveLinks;
  }
  if (project.liveUrl) {
    return [{ label: projectDetailCopy.demo, url: project.liveUrl }];
  }
  return [];
}
