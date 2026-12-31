import { ProjectCatalog } from "@/components/projects/project-catalog";
import styles from "@/components/projects/project-catalog.module.css";
import { FormOutlines } from "@/components/motion/material-form";
import { PageHeader } from "@/components/ui/page-header";
import { pageCopy } from "@/content/profile";
import { getFeaturedProjects, projects, projectCatalogCopy } from "@/content/projects";
import { ideaForms } from "@/lib/idea-looks";
import { projectForm } from "@/lib/project-identity";

const STAGE_FORM = "cookie9";
const forms = [...getFeaturedProjects().map((project) => projectForm(project).form), ...ideaForms];

export const metadata = { alternates: { canonical: "/projects" }, title: pageCopy.projects.title, description: projectCatalogCopy.collectionLabel };

export default function Page() {
  return <div className={`page-width ${styles.page}`}>
    <PageHeader title={pageCopy.projects.title} text={pageCopy.projects.description} page="projects" icon="layers" form={STAGE_FORM} change="flower" />
    {/* The page already has the outline of its own form. */}
    <FormOutlines names={forms.filter((form) => form !== STAGE_FORM)} />
    <ProjectCatalog entries={projects} />
  </div>;
}
