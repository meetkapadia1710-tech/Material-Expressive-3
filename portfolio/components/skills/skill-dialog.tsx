import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { IconButton } from "@/components/ui/icon-button";
import { Modal, closeDialog } from "@/components/ui/modal";
import { projectCatalogCopy } from "@/content/projects";
import { skillsPageCopy as copy } from "@/content/skills";
import type { SkillItem } from "@/content/types";
import type { DialogSource } from "@/lib/grow-from-source";
import { projectIcon } from "@/lib/project-identity";
import type { SkillLook } from "@/lib/skill-looks";
import type { SkillDetail, SkillProjectLink } from "@/lib/skill-projects";
import styles from "./skill-dialog.module.css";
import wall from "./skills-explorer.module.css";

export type OpenSkill = SkillDetail & SkillItem & Pick<SkillLook, "form"> & { tone: number };

function ProjectRow({ project }: { project: SkillProjectLink }) {
  const isPublic = project.visibility === "public";
  const status = project.status && projectCatalogCopy.statusLabels[project.status];
  const content = <>
    <span className={styles.icon} aria-hidden="true" data-project-accent={project.slug}><Icon name={projectIcon(project)} /></span>
    <span className="m3-list-text"><span className={styles.name}>{project.name}</span><small>{[project.category, status].filter(Boolean).join(" · ") || project.tagline}</small></span>
  </>;
  return <li>{isPublic
    ? <Link className="m3-list-item m3-state" href={`/projects/${project.slug}`}>{content}<Icon name="arrow-right" /></Link>
    : <div className="m3-list-item">{content}</div>}</li>;
}

/** What a skill was used for: its projects first, then the detail. */
export function SkillDialog({ skill, source, onClose }: { skill: OpenSkill | null; source: DialogSource; onClose: () => void }) {
  // The last skill stays until the closing motion has ended.
  const [shown, setShown] = useState(skill);
  if (skill && skill !== shown) setShown(skill);
  return (
    <Modal open={Boolean(skill)} source={source} labelledBy="skill-dialog-title" onClose={onClose} className={styles.dialog}>
      {shown ? <>
        {/* The color of what was pressed, for as long as the dialog has its form. */}
        <span className={`${styles.cover} ${wall.tone}`} data-tone={shown.tone} aria-hidden="true" />
        <header className={`m3-dialog-header ${styles.header}`}>
          <span className={`${styles.badge} ${wall.tone}`} data-tone={shown.tone} aria-hidden="true"><MaterialForm className={styles.form} name={shown.form} /><b>{shown.projects.length}</b></span>
          <div>
            <h2 id="skill-dialog-title" className="m3-dialog-title">{shown.name}</h2>
            <p className="m3-dialog-supporting">{[copy.practiceLabels[shown.practice], shown.level].filter(Boolean).join(" · ")}</p>
          </div>
          <IconButton icon="close" variant="tonal" aria-label={copy.closeSkill} onClick={closeDialog} />
        </header>
        <section aria-labelledby="skill-dialog-projects">
          <h3 id="skill-dialog-projects">{copy.projectsTitle(shown.name)}</h3>
          <ul className="m3-list">{shown.projects.map((project) => <ProjectRow key={project.slug} project={project} />)}</ul>
        </section>
        <section>
          <h3>{shown.role}</h3>
          <p>{shown.description}</p>
        </section>
        {shown.highlights?.length ? <section><h3>{copy.applicationsTitle}</h3><ul className={styles.applications}>{shown.highlights.map((item) => <li key={item}>{item}</li>)}</ul></section> : null}
      </> : null}
    </Modal>
  );
}
