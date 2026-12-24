import { ProjectCatalog } from "@/components/projects/project-catalog";
import styles from "@/components/projects/project-catalog.module.css";
import { PageHeader } from "@/components/ui/page-header";
import { pageCopy } from "@/content/profile";
import { projects, projectCatalogCopy } from "@/content/projects";

export const metadata = { alternates: { canonical: "/projects" }, title: pageCopy.projects.title, description: projectCatalogCopy.collectionLabel };

export default function Page() {
  return <div className={`page-width ${styles.page}`}>
    <PageHeader title={pageCopy.projects.title} text={pageCopy.projects.description} page="projects" icon="layers" form="cookie9" change="flower" />
    <ProjectCatalog entries={projects} />
  </div>;
}
