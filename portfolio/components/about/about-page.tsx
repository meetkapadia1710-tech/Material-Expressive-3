import type { ReactNode } from "react";
import type { LeetCodeStats } from "@/lib/leetcode";
import { aboutCopy as copy, pageCopy, profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { Timeline } from "./timeline";
import styles from "./about-page.module.css";

/** The first sentence opens the page in large type. The words stay one paragraph. */
const opening = copy.bio.slice(0, copy.bio.indexOf(". ") + 1);
const restOfBio = copy.bio.slice(opening.length);

function Score({ label, value, scale }: { label: string; value: ReactNode; scale?: number | null }) {
  return <dl className={styles.score}><dt>{label}</dt><dd>{value}{scale ? ` / ${scale}` : null}</dd></dl>;
}

function TopicPanel({ id, title, caption, items, note, className }: {
  id: string;
  title: string;
  caption: string;
  items: readonly { id: string; name: string; supportingText: string; icon: IconName; status?: string | null }[];
  note?: string | null;
  className: string;
}) {
  return (
    <section className={`${styles.panel} ${className}`} id={id} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      <p className={styles.caption}>{caption}</p>
      <ul className="m3-list">
        {items.map((item) => (
          <li key={item.id} className="m3-list-item" data-reveal>
            <span className={styles.icon} aria-hidden="true"><Icon name={item.icon} /></span>
            <span className="m3-list-text"><span className={styles.itemTitle}>{item.name}</span><small>{item.supportingText}</small></span>
            {item.status ? <span className="m3-tag m3-tag--inset">{item.status}</span> : null}
          </li>
        ))}
      </ul>
      {note ? <p className={styles.note}>{note}</p> : null}
    </section>
  );
}

export function AboutPage({ leetCodeStats = null }: { leetCodeStats?: LeetCodeStats | null }) {
  const education = profile.education;
  const learning = skills.find((group) => group.id === "learning");

  return (
    <article className={`page-width ${styles.page}`}>
      <header className={styles.header}>
        <h1>{pageCopy.about.title}</h1>
        <p><Icon name="map" />{profile.location.label}</p>
      </header>

      <section className={`${styles.hero} headerArt`} id="about-bio" aria-labelledby="about-bio-heading" data-whole>
        <span className={styles.heroArt} data-lean aria-hidden="true">
          <MorphingShape className={styles.heroShape} shape="clover" hoverShape="cookie" scrollShape="clover"><Icon name="user" /></MorphingShape>
        </span>
        <h2 id="about-bio-heading">{copy.bioTitle}</h2>
        <p><span className={styles.opening}>{opening}</span>{restOfBio}</p>
        <span data-whole-end hidden />
      </section>

      <div className={styles.background}>
        <section className={styles.education} id="about-education" aria-labelledby="about-education-heading">
          <h2 id="about-education-heading">{copy.educationTitle}</h2>
          <ol className={styles.schools}>
            <li className={styles.degree} data-reveal>
              <MorphingShape plain className={styles.degreeShape}><Icon name="school" /></MorphingShape>
              <p className={styles.period}>{education.startYear}–{education.endYear}</p>
              <h3>{education.institution}</h3>
              <p>{education.degree}<span aria-hidden="true"> · </span>{education.field}</p>
              {education.cgpa !== null ? <Score label={copy.cgpaLabel} value={education.cgpa} scale={education.cgpaScale} /> : null}
            </li>
            {copy.schools.map((school) => (
              <li key={school.id} className={styles.school} data-reveal>
                <div>
                  <h3>{school.institution}</h3>
                  <p>{school.qualification}<span aria-hidden="true"> · </span>{school.classLevel}</p>
                  <p className={styles.period} aria-hidden="true">{school.yearLabel}</p>
                </div>
                <span className="sr-only">{school.screenReaderText}</span>
                <span className={styles.schoolScore} aria-hidden="true">{school.score}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.experience} id="about-experience" aria-labelledby="about-experience-heading">
          <h2 id="about-experience-heading">{copy.experienceTitle}</h2>
          <Timeline>
            {copy.milestones.map((entry) => (
              <li key={entry.id} className={styles.milestone} data-current={entry.current || undefined} aria-current={entry.current ? "step" : undefined}>
                <span className={styles.node} data-ahead="" aria-hidden="true">
                  <MorphingShape plain className={styles.nodeShape} shape={entry.shape} viewShape="circle"><Icon name={entry.icon} /></MorphingShape>
                </span>
                <div className={styles.card}>
                  <p className={styles.meta}><span>{entry.category}</span><span>{entry.dateLabel}</span>{entry.current ? <span className="m3-tag"><Icon name="clock" />{copy.currentLabel}</span> : null}</p>
                  <h3>{entry.title}</h3>
                  <p className={styles.organization}>{entry.organization}</p>
                  <p>{entry.description}</p>
                  <ul className={styles.tags} aria-label={copy.keywordsLabel}>{entry.chips.map((chip) => <li key={chip} className="m3-tag m3-tag--inset">{chip}</li>)}</ul>
                  {entry.documents?.length ? (
                    <ul className={styles.documents} aria-label={copy.documentsLabel}>
                      {entry.documents.map((document) => (
                        <li key={document.label}>
                          {document.url
                            ? <a className="m3-chip" href={document.url} target="_blank" rel="noopener noreferrer"><Icon name="file" />{document.label}<Icon name="arrow-up-right" /></a>
                            : <><Icon name="file" /><span>{document.label}<small>{copy.onRequest}</small></span></>}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </li>
            ))}
          </Timeline>
        </section>

        <section className={styles.principles} id="about-principles" aria-labelledby="about-principles-heading">
          <h2 id="about-principles-heading">{copy.principlesTitle}</h2>
          <ul>
            {copy.principles.map((principle) => (
              <li key={principle.id}>
                <Icon name={principle.icon} />
                <div>
                  <h3>{principle.title}</h3>
                  <p>{principle.dynamicSummary && leetCodeStats
                    ? principle.dynamicSummary(leetCodeStats.totalDisplay, leetCodeStats.easy.count, leetCodeStats.medium.count, leetCodeStats.hard.count)
                    : principle.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <h3 id="about-tools-heading">{copy.dailyEnvironmentLabel}</h3>
          <ul className={styles.tags} aria-labelledby="about-tools-heading">{copy.dailyEnvironment.map((tool) => <li key={tool} className="m3-tag m3-tag--inset">{tool}</li>)}</ul>
        </section>
      </div>

      <section className={styles.campus} id="about-campus" aria-labelledby="about-campus-heading">
        <h2 id="about-campus-heading">{copy.campusTitle}</h2>
        <ul>
          {copy.campusCommunities.map((community) => (
            <li key={community.id} data-shape-scope>
              <MorphingShape plain className={styles.campusShape} shape={community.shape} pressShape="diamond"><Icon name={community.icon} /></MorphingShape>
              <h3>{community.name}</h3>
              <p className={styles.period}>{community.period}</p>
              <p>{community.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className={styles.topics}>
        <TopicPanel id="about-learning" className={styles.learning} title={copy.learningTitle} caption={copy.learningCaption} items={copy.learningItems} note={learning?.note} />
        <TopicPanel id="about-next" className={styles.learnt} title={copy.learntTitle} caption={copy.learntCaption} items={copy.exploreItems} />
      </div>
    </article>
  );
}
