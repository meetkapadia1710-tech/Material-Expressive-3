import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { FillingText } from "@/components/motion/filling-text";
import { MaterialForm } from "@/components/motion/material-form";
import { projectDetailCopy as copy } from "@/content/projects";
import type { Project } from "@/content/types";
import type { getProjectDetailContent } from "@/lib/project-detail";
import { statusIcons } from "@/lib/project-identity";
import { fitText, leadSize, problemIcon, splitLead, STORY_FORMS } from "@/lib/project-story";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import styles from "./project-story.module.css";

function Mark({ form, icon }: { form: MaterialShapeName; icon: IconName }) {
  return <span className={styles.mark} data-decoration aria-hidden="true"><MaterialForm className={styles.form} name={form} /><Icon name={icon} filled /></span>;
}

function Tile({ id, kind, title, lead, rest, children }: { id: string; kind: string; title: string; lead: string; rest: string | null; children?: ReactNode }) {
  return (
    <section id={id} className={styles.tile} data-kind={kind} data-cuts={children ? true : undefined} aria-labelledby={`${id}-heading`} data-reveal>
      <h2 id={`${id}-heading`}>{title}</h2>
      <p className={styles.lead} data-size={leadSize(lead)}>{lead}</p>
      {rest ? <p className={styles.rest}>{rest}</p> : null}
      {children}
    </section>
  );
}

/**
 * What a project was for and how it was made, in large panels: the problem in huge letters, what Meet did and what was
 * hard about it, and the tools as words. What is not known has no panel. An odd one out has the whole row.
 */
export function ProjectStory({ project, content }: { project: Project; content: ReturnType<typeof getProjectDetailContent> }) {
  const { problem, role, status, statusDetail, challenges, lessons, stack } = content;
  const note = status === "concept" ? copy.conceptNote : status === "prototype" ? copy.prototypeNote : null;
  const said = [statusDetail, note].filter(Boolean).join(" ");
  const standing = status ? { lead: copy.statusLabels[status], rest: said || null } : said ? splitLead(said) : null;
  const team = Boolean(role && /\b(team|alongside)\b/i.test(role));
  return (
    <>
      {problem ? (
        <section id="project-problem" className={`${styles.tile} ${styles.problem}`} data-kind="problem" data-cuts data-later="once" aria-labelledby="project-problem-heading">
          <h2 id="project-problem-heading">{copy.problem}</h2>
          <div className={styles.huge} style={{ "--fit": fitText(problem.length, 92) } as CSSProperties}><FillingText text={problem} /></div>
          <Mark form={STORY_FORMS.problem} icon={problemIcon(project)} />
        </section>
      ) : null}
      {standing || role || challenges || lessons ? (
        <div className={styles.pairs} data-later="once" style={{ "--tiles": [standing, role, challenges, lessons].filter(Boolean).length } as CSSProperties}>
          {standing ? <Tile id="project-status" kind="status" title={copy.status} {...standing}><Mark form={STORY_FORMS.status} icon={status ? statusIcons[status] : "check"} /></Tile> : null}
          {role ? <Tile id="project-role" kind="role" title={copy.role} {...splitLead(role)}><Mark form={STORY_FORMS.role} icon={team ? "people" : "user"} /></Tile> : null}
          {challenges ? <Tile id="project-reflection" kind="challenges" title={copy.challenges} {...splitLead(challenges)} /> : null}
          {lessons ? <Tile id={challenges ? "project-lessons" : "project-reflection"} kind="lessons" title={copy.lessons} {...splitLead(lessons)} /> : null}
        </div>
      ) : null}
      {stack.length ? (
        <section id="project-stack" className={`${styles.tile} ${styles.stack}`} data-kind="stack" data-later="once" aria-labelledby="project-stack-heading">
          <h2 id="project-stack-heading">{copy.stack}</h2>
          <ul style={{ "--fit": fitText(stack.join(" ").length, 80) } as CSSProperties}>{stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
        </section>
      ) : null}
    </>
  );
}
