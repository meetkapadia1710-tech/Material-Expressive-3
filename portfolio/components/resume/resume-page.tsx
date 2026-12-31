import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { FormOutlines, MaterialForm } from "@/components/motion/material-form";
import { TurningForms } from "@/components/motion/turning-forms";
import { Stage } from "@/components/ui/stage";
import type { TileColor } from "@/components/ui/color-tile";
import { getProjectBySlug } from "@/content/projects";
import type { CodingStatsBundle } from "@/lib/coding-stats";
import { projectForm, projectIcon } from "@/lib/project-identity";
import { buildResume, type ResumeEntry, type ResumeSection } from "@/lib/resume";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import { ResumeActions } from "./resume-actions";
import styles from "./resume-page.module.css";

const STAGE_FORM = "gem";
const contactIcons = { email: "mail", github: "github", linkedin: "linkedin" } as const;

/** The colors of the tiles of a section, in turn. Projects bring their own. */
const colors: Record<string, readonly TileColor[]> = {
  education: ["primary", "primary-soft", "tertiary-soft"],
  experience: ["tertiary"],
  coding: ["secondary", "primary-soft", "tertiary-soft"],
  certifications: ["tertiary-soft", "primary-soft", "primary-soft", "tertiary-soft"],
};
const UNIVERSITY_FORM = "cookie9";
const JOB_FORM = "clover8";

/** On paper all of it is a line of text. On the screen a form has room for what counts most (resume-page.module.css). */
function Art({ form, change, children }: { form: MaterialShapeName; change?: MaterialShapeName; children: ReactNode }) {
  return <span className={styles.art} aria-hidden="true"><MaterialForm className={styles.form} name={form} change={change} />{children}</span>;
}

function Entry({ entry, section, color }: { entry: ResumeEntry; section: string; color?: TileColor }) {
  const { title, detail, subtitle, highlight, text, points, tools } = entry;
  const project = section === "projects" ? getProjectBySlug(entry.id) : null;
  // "CGPA: 8.5" is a name and a number, "89.8%" is only a number.
  const [number, name] = (highlight ?? "").split(": ").reverse();
  return (
    <li data-cuts data-tile={color} data-project-accent={project?.slug} data-turns={project ? true : undefined}>
      {project ? <Art {...projectForm(project)}><Icon name={projectIcon(project)} filled /></Art> : null}
      {section === "experience" ? <Art form={JOB_FORM}><Icon name="briefcase" filled /></Art> : null}
      {name ? <Art form={UNIVERSITY_FORM}><span className={styles.score}><strong>{number}</strong>{name}</span></Art> : null}
      {number && !name ? <strong className={styles.number} data-screen aria-hidden="true">{number}</strong> : null}
      <div className={styles.title}>
        <h3>{project ? <Link className={styles.open} href={`/projects/${project.slug}`}>{title}</Link> : title}</h3>
        {detail ? <p>{detail}</p> : null}
      </div>
      {subtitle ? <p className={styles.subtitle}>{subtitle}{highlight ? <span className={styles.said}> · <strong>{highlight}</strong></span> : null}</p> : null}
      {text ? <p className={styles.text}>{text}</p> : null}
      {points?.length ? <ul className={styles.points}>{points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
      {tools?.length ? <p className={styles.tools}>{tools.join(" · ")}</p> : null}
    </li>
  );
}

/** "768 solved (…)": the number is large. */
function Counted({ value }: { value: string }) {
  const [, number, rest] = value.match(/^([\d,.]+) (.*)$/) ?? [];
  return number ? <><strong className={styles.number}>{number}</strong>{rest}</> : value;
}

/** "Go (Basic), Git": each name is a word of its own, and what is in brackets is smaller. */
function Words({ value }: { value: string }) {
  return value.split(", ").map((word) => {
    const [, name, note] = word.match(/^(.+?) (\(.+\))$/) ?? [null, word, null];
    return <span key={word} className={styles.word}>{name}{note ? <span className={styles.note}> {note}</span> : null}</span>;
  });
}

function Section({ id, title, entries, facts }: ResumeSection) {
  const tiles = colors[id] ?? [];
  const items = entries?.map((entry, index) => <Entry key={entry.id} entry={entry} section={id} color={tiles[index % tiles.length]} />);
  const Value = id === "skills" ? Words : Counted;
  return (
    <section className={styles.section} data-later="once" aria-labelledby={`resume-${id}`}>
      <h2 id={`resume-${id}`}>{title}</h2>
      {items ? id === "projects" ? <TurningForms className={styles.entries} data-section={id}>{items}</TurningForms> : <ul className={styles.entries} data-section={id}>{items}</ul> : null}
      {facts ? <dl className={styles.facts} data-section={id}>{facts.map(({ label, value }, index) => <div key={label} data-tile={tiles[index % tiles.length]}><dt>{label}</dt><dd><span className={styles.said}>{value}</span><span className={styles.shown} data-screen aria-hidden="true"><Value value={value} /></span></dd></div>)}</dl> : null}
    </section>
  );
}

export function ResumePage({ codingStats = null }: { codingStats?: CodingStatsBundle | null } = {}) {
  const resume = buildResume(codingStats);
  const projects = resume.sections.find(({ id }) => id === "projects")?.entries?.map(({ id }) => getProjectBySlug(id)) ?? [];
  const forms = [UNIVERSITY_FORM, JOB_FORM, ...projects.flatMap((project) => project ? projectForm(project).form : [])] as const;
  return (
    <article className={`page-width ${styles.page}`}>
      <header>
        <Stage page="resume" icon="file" form={STAGE_FORM} change="cookie6">
          <h1>{resume.name}</h1>
          <p>{resume.headline}</p>
          <ResumeActions resume={resume} />
        </Stage>
        <ul className={styles.contacts} data-whole>
          <li><Icon name="map" />{resume.location}</li>
          {resume.contacts.map(({ id, text, href }) => (
            <li key={id}><a href={href} {...id === "email" ? {} : { target: "_blank", rel: "noopener noreferrer" }}><Icon name={contactIcons[id]} />{text}</a></li>
          ))}
          <li data-whole-end hidden />
        </ul>
      </header>
      <FormOutlines names={forms.filter((form) => form !== STAGE_FORM)} />
      {resume.sections.map((section) => <Section key={section.id} {...section} />)}
    </article>
  );
}
