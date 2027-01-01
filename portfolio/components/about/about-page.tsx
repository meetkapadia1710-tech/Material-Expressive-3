import type { ReactNode } from "react";
import type { LeetCodeStats } from "@/lib/leetcode";
import { aboutCopy as copy, pageCopy, profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { Icon, type IconName } from "@/components/icon";
import { FormOutlines } from "@/components/motion/material-form";
import { ColorTile, TileLinks, TileWords, WordFlow, type TileColor } from "@/components/ui/color-tile";
import { Stage } from "@/components/ui/stage";
import { PRINCIPLE_REST, principleForms } from "@/lib/principle-looks";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import { Desk } from "./desk";
import { HowIBuild } from "./how-i-build";
import styles from "./about-page.module.css";

/** The first sentence opens the page in large type. The words stay one paragraph. */
const opening = copy.bio.slice(0, copy.bio.indexOf(". ") + 1);
const restOfBio = copy.bio.slice(opening.length);

/** The entries take turns with these colors and forms. The latest milestone has the strongest color. */
const SCHOOLS: readonly TileColor[] = ["tertiary-soft", "primary-soft"];
const MILESTONES: readonly (readonly [TileColor, MaterialShapeName])[] = [["tertiary-soft", "cookie4"], ["secondary", "clover4"], ["primary-soft", "pill"], ["primary", "sunny"]];
const CAMPUS: readonly (readonly [TileColor, MaterialShapeName])[] = [["secondary", "cookie6"], ["primary-soft", "flower"], ["tertiary-soft", "softBurst"]];
/** The page opens with one of these forms already. */
const STAGE_FORM = "clover4";
const FORMS = new Set<MaterialShapeName>(["cookie9", PRINCIPLE_REST, ...principleForms, ...[...MILESTONES, ...CAMPUS].map(([, form]) => form)]);
FORMS.delete(STAGE_FORM);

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
    <section className={`${styles.panel} ${className}`} data-later="once" id={id} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
      <p className={styles.caption}>{caption}</p>
      <ul className="m3-list">
        {items.map((item) => (
          <li key={item.id} className="m3-list-item" data-reveal>
            <span className={styles.icon} aria-hidden="true"><Icon name={item.icon} filled /></span>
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
      <Stage page="about" icon="user" form={STAGE_FORM} change="cookie4" growing>
        <header>
          <h1>{pageCopy.about.title}</h1>
          <p className={styles.place}><Icon name="map" />{profile.location.label}</p>
        </header>
        <section className={styles.bio} id="about-bio" aria-labelledby="about-bio-heading">
          <h2 id="about-bio-heading">{copy.bioTitle}</h2>
          <p><span className={styles.opening}>{opening}</span>{restOfBio}</p>
        </section>
        <Desk label={copy.desk.label} turnLabel={copy.desk.turnLabel} first="screen" places={[
          { thing: "books", href: "#about-education", name: copy.educationTitle },
          { thing: "case", href: "#about-experience", name: copy.desk.experience },
          { thing: "screen", href: "#about-principles", name: copy.principlesTitle },
          { thing: "camera", href: "#about-campus", name: copy.campusTitle },
          { thing: "plant", href: "#about-learning", name: copy.learningTitle },
        ]} />
      </Stage>

      <FormOutlines names={FORMS} />

      <section className={styles.section} data-later="once" id="about-education" aria-labelledby="about-education-heading">
        <h2 id="about-education-heading">{copy.educationTitle}</h2>
        <ol className={`tiles ${styles.schools}`} data-whole>
          <ColorTile
            className={styles.degree} color="primary"
            {...education.cgpa !== null ? { form: "cookie9" as const, mark: <Score label={copy.cgpaLabel} value={education.cgpa} scale={education.cgpaScale} /> } : null}
          >
            <p className={styles.period}>{education.startYear}–{education.endYear}</p>
            <h3>{education.institution}</h3>
            <p className="tile-sub">{education.degree}<span aria-hidden="true"> · </span>{education.field}</p>
          </ColorTile>
          {copy.schools.map((school, index) => (
            <ColorTile key={school.id} className={styles.school} color={SCHOOLS[index % SCHOOLS.length]}>
              <span className={styles.schoolScore} aria-hidden="true">{school.score}</span>
              <h3>{school.institution}</h3>
              <p aria-hidden="true">{school.qualification} · {school.classLevel}, {school.yearLabel}</p>
              <span className="sr-only">{school.screenReaderText}</span>
            </ColorTile>
          ))}
          <li data-whole-end hidden />
        </ol>
      </section>

      <section className={styles.section} data-later="once" id="about-experience" aria-labelledby="about-experience-heading">
        <h2 id="about-experience-heading">{copy.experienceTitle}</h2>
        <ol className={`tiles ${styles.milestones}`} data-whole>
          {copy.milestones.map((entry, index) => {
            const [color, form] = MILESTONES[index % MILESTONES.length];
            return (
              <ColorTile key={entry.id} color={color} form={form} mark={<Icon name={entry.icon} filled />} aria-current={entry.current ? "step" : undefined}>
                <p className="tile-lead">{entry.dateLabel}{entry.current ? `, ${copy.currentLabel.toLowerCase()}` : null}<br />{entry.category}</p>
                <h3>{entry.title}</h3>
                <p className="tile-sub">{entry.organization}</p>
                <p>{entry.description}</p>
                <TileWords label={copy.keywordsLabel} words={entry.chips} />
                <TileLinks label={copy.documentsLabel} links={entry.documents ?? []} note={copy.onRequest} />
              </ColorTile>
            );
          })}
          <li data-whole-end hidden />
        </ol>
      </section>

      <section className={styles.section} data-later="once" id="about-principles" aria-labelledby="about-principles-heading">
        <HowIBuild title={copy.principlesTitle} headingId="about-principles-heading" principles={copy.principles.map(({ id, title, short, icon, description, dynamicSummary }) => ({
          id, title, short, icon,
          text: dynamicSummary && leetCodeStats
            ? dynamicSummary(leetCodeStats.totalDisplay, leetCodeStats.easy.count, leetCodeStats.medium.count, leetCodeStats.hard.count)
            : description,
        }))} />
        <h3 className={styles.tools} id="about-tools-heading">{copy.dailyEnvironmentLabel}</h3>
        <WordFlow aria-labelledby="about-tools-heading" words={copy.dailyEnvironment} />
      </section>

      <section className={styles.section} data-later="once" id="about-campus" aria-labelledby="about-campus-heading">
        <h2 id="about-campus-heading">{copy.campusTitle}</h2>
        <ul className={`tiles ${styles.campus}`} data-whole>
          {copy.campusCommunities.map((community, index) => {
            const [color, form] = CAMPUS[index % CAMPUS.length];
            return (
              <ColorTile key={community.id} color={color} form={form} mark={<Icon name={community.icon} filled />} inside>
                <h3>{community.name}</h3>
                <p className="tile-sub">{community.period}</p>
                <p>{community.description}</p>
              </ColorTile>
            );
          })}
          <li data-whole-end hidden />
        </ul>
      </section>

      <div className={styles.topics}>
        <TopicPanel id="about-learning" className={styles.learning} title={copy.learningTitle} caption={copy.learningCaption} items={copy.learningItems} note={learning?.note} />
        <TopicPanel id="about-next" className={styles.learnt} title={copy.learntTitle} caption={copy.learntCaption} items={copy.exploreItems} />
      </div>
    </article>
  );
}
