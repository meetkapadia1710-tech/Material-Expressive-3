import { getProjectPages, hasProjectDetails, projectDetailCopy } from "@/content/projects";
import type { Project } from "@/content/types";
import { getPrimaryDesktopMedia } from "@/lib/project-media";

export function nonEmptyText(value: string | null): string | null {
  return value?.trim() || null;
}

export function getProjectDetailContent(project: Project) {
  const liveLinks = (project.liveLinks ?? [])
    .map((entry) => ({ label: entry.label.trim(), url: entry.url.trim() }))
    .filter((entry) => entry.label && entry.url);
  const liveUrl = nonEmptyText(project.liveUrl) ?? liveLinks[0]?.url ?? null;
  const resolvedLiveLinks = liveLinks.length
    ? liveLinks
    : liveUrl
      ? [{ label: projectDetailCopy.demo, url: liveUrl }]
      : [];

  const content = {
    overview: nonEmptyText(project.tagline),
    problem: nonEmptyText(project.problem),
    role: nonEmptyText(project.role),
    stack: (project.stack ?? []).map((item) => item.trim()).filter(Boolean),
    features: (project.features ?? []).map((item) => item.trim()).filter(Boolean),
    benchmark: project.benchmark,
    media: (project.media ?? []).filter((item) => item.src.trim()).map((item) => ({ ...item, src: item.src.trim(), alt: item.alt.trim() })),
    challenges: nonEmptyText(project.challenges),
    lessons: nonEmptyText(project.lessons),
    repoUrl: nonEmptyText(project.repoUrl),
    liveUrl,
    liveLinks: resolvedLiveLinks,
    clientProject: Boolean(project.clientProject),
    status: project.status,
    statusDetail: nonEmptyText(project.statusDetail),
  };
  // The main screenshot opens the page. On its own it does not need a gallery too.
  const hero = getPrimaryDesktopMedia({ ...project, media: content.media });
  const gallery = content.media.length === 1 && hero ? [] : content.media;
  const reflectionTitle = !content.lessons ? projectDetailCopy.challenges : !content.challenges ? projectDetailCopy.lessons : projectDetailCopy.reflection;

  // The parts of the page worth a link. The status, the role and the tools stand between the first two.
  const sections: { id: string; title: string }[] = [];
  if (content.problem) sections.push({ id: "project-problem", title: projectDetailCopy.problem });
  if (content.challenges || content.lessons) sections.push({ id: "project-reflection", title: reflectionTitle });
  if (content.features.length) sections.push({ id: "project-features", title: projectDetailCopy.features });
  if (content.benchmark) sections.push({ id: "project-benchmark", title: projectDetailCopy.benchmark });
  if (gallery.length) sections.push({ id: "project-media", title: projectDetailCopy.media });
  return { ...content, hero, gallery, sections };
}

export function getAdjacentProjects(slug: string, entries: readonly Project[] = getProjectPages()) {
  const ordered = entries.filter((project) => project.visibility === "public" && hasProjectDetails(project)).toSorted((a, b) => a.order - b.order);
  const index = ordered.findIndex((project) => project.slug === slug);
  if (index < 0) return { previous: null, next: null };
  return { previous: ordered[index - 1] ?? null, next: ordered[index + 1] ?? null };
}
