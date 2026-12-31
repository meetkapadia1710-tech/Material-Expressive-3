import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import { FormOutlines, MaterialForm } from "@/components/motion/material-form";
import { TurningForms } from "@/components/motion/turning-forms";
import { ProjectMediaThumb } from "@/components/projects/project-media-thumb";
import { homeCopy, profile } from "@/content/profile";
import { getFeaturedProjects } from "@/content/projects";
import { getHomeStats } from "@/lib/home-stats";
import type { LeetCodeStats } from "@/lib/leetcode";
import { getPrimaryDesktopMedia } from "@/lib/project-media";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import { Icon } from "../icon";
import { ClockWidget } from "./clock-widget";

/** A word with a hyphen in it stays on one line. */
const inWholeWords = (text: string) => text.split(" ").map((word, index) => (
  <Fragment key={index}>{index ? " " : ""}{word.includes("-") ? <span className="whole-word">{word}</span> : word}</Fragment>
));

/** What does not fit into a widget. */
const Detail = ({ children }: { children: string }) => children ? <span className="sr-only">, {children}</span> : null;

/** One wave for all levels: 13 halves, 38 wide. Each level is a piece of it, as long as its share, and `GAP` lies between them. */
const WAVE = `M11 33${Array.from({ length: 13 }, (_, index) => `q19 ${index % 2 ? 24 : -24} 38 0`).join("")}`;
const GAP = 7.2;

function LevelWave({ counts }: { counts: number[] }) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const lengths = counts.map((count) => (count / (total || 1)) * (100 - GAP * (counts.length - 1)));
  return (
    <svg className="level-wave" viewBox="0 0 516 66" data-seen="false" aria-hidden="true">
      {lengths.map((length, index) => (
        <path key={index} d={WAVE} pathLength="100" style={{ "--from": lengths.slice(0, index).reduce((sum, before) => sum - before - GAP, 0), "--length": length } as CSSProperties} />
      ))}
    </svg>
  );
}

/** Every outline is on the page once. */
export const WIDGET_FORMS: readonly MaterialShapeName[] = ["cookie12", "clover8", "cookie4", "arch", "softBurst"];

/** What there is to know at a glance, like the widgets on a phone's home screen. Each one but the clock opens more. */
export function Widgets({ leetCodeStats, contributions }: { leetCodeStats: LeetCodeStats | null; contributions: number | null }) {
  const { availability, education } = profile;
  const projects = getFeaturedProjects();
  const { cgpa, leetcode, github, projects: selected } = getHomeStats({ projects, leetCodeStats, contributions, education });
  const pictured = projects.find(({ slug }) => slug === homeCopy.projects.widgetPhoto) ?? projects.at(0);
  const photo = pictured && getPrimaryDesktopMedia(pictured);
  return (
    <>
      {/* The nine-sided cookie is on the poster already. */}
      <FormOutlines names={WIDGET_FORMS} size={600} />
      <TurningForms className="widgets page-width next-frame" data-later="once" aria-label="At a glance">
        <ClockWidget />
        {cgpa ? (
          <li className="widget" data-reveal>
            <Link className="widget-link widget-grade" href="/about#about-education">
              <MaterialForm name="clover8" change="cookie4" className="widget-form" />
              <strong className="widget-number">{cgpa.value}</strong> <span className="widget-label">{cgpa.label}</span>
              <Detail>{cgpa.detail}</Detail>
            </Link>
          </li>
        ) : null}
        {availability.open ? (
          <li className="widget widget--wide widget-open" data-reveal>
            <div>
              <p className="widget-title">{inWholeWords(availability.statusLabel)}</p>
              {availability.responseCommitment ? <p className="widget-label">{availability.responseCommitment}</p> : null}
            </div>
            {/* The whole widget is the link. */}
            <Link className="widget-mail" href={homeCopy.contactCta.href} aria-label={homeCopy.contactCta.label} data-tooltip={homeCopy.contactCta.label}>
              <span><MaterialForm name="cookie9" change="softBurst" className="widget-form" /><Icon name="mail" filled /></span>
            </Link>
          </li>
        ) : null}
        {leetcode ? (
          <li className="widget widget--wide" data-reveal>
            <Link className="widget-solved" href="/achievements#achievement-coding">
              <strong className="widget-number">{leetcode.value}</strong> <span className="widget-label">{leetcode.label}</span>{" "}
              <LevelWave counts={leetcode.levels.map(([, count]) => count)} />
              <span className="widget-levels">{leetcode.levels.map(([level, count]) => <span key={level}>{count} {level} </span>)}</span>
            </Link>
          </li>
        ) : null}
        {github ? (
          <li className="widget" data-reveal>
            <Link className="widget-link widget-commits" href="/achievements#achievement-github">
              <MaterialForm name="cookie4" change="clover8" className="widget-form" />
              <strong className="widget-number">{github.value}</strong> <span className="widget-label">{github.label}</span>
              <Detail>{github.detail}</Detail>
            </Link>
          </li>
        ) : null}
        {selected ? (
          <li className="widget" data-reveal>
            <Link className="widget-link widget-projects" href="/projects">
              {photo ? <MaterialForm name="arch" className="widget-photo"><ProjectMediaThumb media={{ ...photo, alt: "" }} sizes="(width < 744px) 50vw, 301px" /></MaterialForm> : null}
              <span className="widget-badge">
                <MaterialForm name="softBurst" change="cookie12" className="widget-form" />
                <strong>{selected.value}</strong> <span>{selected.label}</span>
              </span>
              <Detail>{selected.detail}</Detail>
            </Link>
          </li>
        ) : null}
      </TurningForms>
    </>
  );
}
