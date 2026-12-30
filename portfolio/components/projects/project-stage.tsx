import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { ProjectPicture } from "@/components/projects/project-pictures";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { StageForm } from "@/components/ui/stage-form";
import { siteCopy } from "@/content/profile";
import { projectDetailCopy as copy } from "@/content/projects";
import type { Project, ProjectMedia } from "@/content/types";
import { fitName, splitName } from "@/lib/name-lines";
import type { getProjectDetailContent } from "@/lib/project-detail";
import { projectForm, projectIcon } from "@/lib/project-identity";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import { projectPart } from "@/lib/shared-project";
import styles from "./project-stage.module.css";

/** How high a name may get, in widths of its room: beside a picture, and in a narrow column. */
const LOW = 0.24;
const HIGH = 0.62;

/** A name as large as it fits (lib/name-lines.ts). It breaks at other words in a narrow column than in a wide one. */
function ProjectName({ name }: { name: string }) {
  const { main, other } = splitName(name);
  const [low, high] = [fitName(main, LOW), fitName(main, HIGH)];
  /** After which words a line ends. */
  const ends = ({ lines }: typeof low) => lines.slice(0, -1).reduce<number[]>((last, line) => [...last, (last.at(-1) ?? 0) + line.split(" ").length], []);
  const [lowEnds, highEnds] = [ends(low), ends(high)];
  return (
    <span className={styles.name} style={{ "--low": low.size, "--low-lines": low.lines.length, "--high": high.size, "--high-lines": high.lines.length } as CSSProperties}>
      <span className={styles.letters}>
        {main.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index ? " " : null}
            {lowEnds.includes(index) ? <br className={styles.low} /> : null}
            {highEnds.includes(index) ? <br className={styles.high} /> : null}
            {word}
          </Fragment>
        ))}
      </span>
      {other ? <>{" "}<span className={styles.other}>{other}</span></> : null}
    </span>
  );
}

const ratioOf = ({ width, height, viewport }: ProjectMedia) => (width ?? (viewport === "mobile" ? 640 : 1280)) / (height ?? (viewport === "mobile" ? 1385 : 800));

/** The project's form, so large that the edge cuts it off, and its screenshot in front of it. On its own page the form follows the page. */
function Show({ project, picture, own = false, children }: { project: Project; picture: ProjectMedia | null; own?: boolean; children?: ReactNode }) {
  const { form, change } = projectForm(project);
  return (
    <div className={styles.show} data-pictured={picture ? "" : undefined}>
      <span className={styles.ground} data-decoration aria-hidden="true" {...projectPart(project.slug, "shape")}>
        <span className={styles.form} data-lean="24">
          {own ? <StageForm form={form} change={change} /> : <MaterialForm className={styles.outline} name={form} change={change} />}
          {picture ? null : <span className={styles.mark} data-lean-still><Icon name={projectIcon(project)} filled /></span>}
        </span>
      </span>
      {picture ? <div className={styles.picture} style={{ "--ratio": ratioOf(picture) } as CSSProperties} {...projectPart(project.slug, "picture")}>{children}</div> : null}
    </div>
  );
}

/** What a project's page opens with: its name as wide as the page on the project's own color, and its screenshot. */
export function ProjectStage({ project, content }: { project: Project; content: ReturnType<typeof getProjectDetailContent> }) {
  const { hero, liveLinks, repoUrl, overview } = content;
  const several = liveLinks.length > 1;
  const category = [project.category, content.clientProject ? copy.clientProjectNote : null].filter(Boolean).join(" · ");
  return (
    <header className={`${styles.stage} ${styles.field}`} data-whole {...projectPart(project.slug, "panel")}>
      <div className={styles.top}>
        <Link className={`button button-text button--small m3-state ${styles.back}`} href="/projects" prefetch data-returns><Icon name="arrow-right" />{siteCopy.backToProjects}</Link>
        <p>{category}</p>
      </div>
      <h1><span {...projectPart(project.slug, "title")}><ProjectName name={project.name} /></span></h1>
      <div className={styles.words}>
        {overview ? <p>{overview}</p> : null}
        {liveLinks.length || repoUrl ? (
          <div id="project-links" className={styles.actions} role="group" aria-label={copy.links}>
            {liveLinks.map((link) => (
              <a key={link.url} className="button button--medium m3-state" href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${several ? link.label : copy.demo} (opens in new tab)`}>
                {several ? link.label : copy.demo}<Icon name="arrow-up-right" />
              </a>
            ))}
            {repoUrl ? <a className={`button button--medium m3-state ${liveLinks.length ? styles.second : ""}`.trim()} href={repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${copy.repo} (opens in new tab)`}>{copy.repo}<Icon name="github" /></a> : null}
          </div>
        ) : null}
      </div>
      <Show project={project} picture={hero} own>
        {hero ? <ProjectPicture media={hero} label={`${project.name}, ${(hero.viewport === "mobile" ? copy.mobile : copy.desktop).toLowerCase()}`} sizes="(width < 840px) 130vw, (width < 1440px) 56vw, 790px" priority /> : null}
      </Show>
      <span data-whole-end hidden />
    </header>
  );
}

/** The page ends with the next project, in the color of that one. */
export function NextProject({ project, rel }: { project: Project; rel: "prev" | "next" }) {
  const picture = getPrimaryDesktopMedia(project);
  return (
    <Link className={`${styles.next} ${styles.field} m3-state`} href={`/projects/${project.slug}`} rel={rel} prefetch data-project-accent={project.slug} data-whole {...projectPart(project.slug, "panel")}>
      <span className={styles.direction}>{rel === "prev" ? copy.previous : copy.next}<Icon name="arrow-right" /></span>
      <span className={styles.title}><span {...projectPart(project.slug, "title")}><ProjectName name={project.name} /></span></span>
      <Show project={project} picture={picture}>
        {picture ? <ProjectMediaThumb media={{ ...picture, alt: "" }} sizes="(width < 600px) 100vw, 560px" /> : null}
      </Show>
      <span data-whole-end hidden />
    </Link>
  );
}
