import { Icon } from "@/components/icon";
import { Stage } from "@/components/ui/stage";
import type { CodingStatsBundle } from "@/lib/coding-stats";
import { buildResume, type ResumeEntry, type ResumeSection } from "@/lib/resume";
import { ResumeActions } from "./resume-actions";
import styles from "./resume-page.module.css";

const contactIcons = { email: "mail", github: "github", linkedin: "linkedin" } as const;

function Entry({ title, detail, subtitle, highlight, text, points, tools }: ResumeEntry) {
  return (
    <li>
      <div className={styles.title}>
        <h3>{title}</h3>
        {detail ? <p>{detail}</p> : null}
      </div>
      {subtitle ? <p className={styles.subtitle}>{subtitle}{highlight ? <> · <strong>{highlight}</strong></> : null}</p> : null}
      {text ? <p>{text}</p> : null}
      {points?.length ? <ul className={styles.points}>{points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
      {tools?.length ? <p className={styles.tools}>{tools.join(" · ")}</p> : null}
    </li>
  );
}

function Section({ id, title, entries, facts }: ResumeSection) {
  return (
    <section className={styles.section} data-later="once" aria-labelledby={`resume-${id}`}>
      <h2 id={`resume-${id}`}>{title}</h2>
      {entries ? <ul className={styles.entries} data-section={id}>{entries.map((entry) => <Entry key={entry.id} {...entry} />)}</ul> : null}
      {facts ? <dl className={styles.facts}>{facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : null}
    </section>
  );
}

export function ResumePage({ codingStats = null }: { codingStats?: CodingStatsBundle | null } = {}) {
  const resume = buildResume(codingStats);
  return (
    <article className={`page-width ${styles.page}`}>
      <header>
        <Stage page="resume" icon="file" form="gem" change="cookie6">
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
      {resume.sections.map((section) => <Section key={section.id} {...section} />)}
    </article>
  );
}
