import { ProjectCatalog } from "@/components/projects/project-catalog";
import styles from "@/components/projects/project-catalog.module.css";
import { PageHeader } from "@/components/ui/page-header";
import { pageCopy } from "@/content/profile";
import { projects, projectCatalogCopy } from "@/content/projects";
import { projectAccentStyle } from "@/lib/project-accent";

export const metadata = { alternates: { canonical: "/projects" }, title: pageCopy.projects.title, description: projectCatalogCopy.collectionLabel };

const accentStyles = Object.fromEntries(projects.flatMap((project) => {
  const style = projectAccentStyle(project.accentSeed);
  return style ? [[project.slug, style]] : [];
}));

export default function Page() {
  return <div className={`page-width ${styles.page}`}>
    <PageHeader title={pageCopy.projects.title} text={pageCopy.projects.description} icon="layers" shape="cookie" />
    <ProjectCatalog entries={projects} accentStyles={accentStyles} />
  </div>;
}
