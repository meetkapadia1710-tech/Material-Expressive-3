import Link from "next/link";
import { SVGMaskEffectDemo } from "@/components/ui/svg-mask-effect";
import { homeCopy } from "@/content/profile";
import { getFeaturedProjects } from "@/content/projects";
import { skillCategories, skills } from "@/content/skills";
import type { LeetCodeStats } from "@/lib/leetcode";
import { POSTER_FORMS } from "@/lib/home-forms";
import { projectForm } from "@/lib/project-identity";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import { TOOL_FORMS, toolRows } from "@/lib/tool-rows";
import { Icon } from "../icon";
import { FormOutlines } from "../motion/material-form";
import { HomeIntro } from "./home-intro";
import { MovingTools } from "./moving-tools";
import { Poster } from "./poster";
import { SelectedProjects } from "./selected-projects";
import { WIDGET_FORMS, Widgets } from "./widgets";
import "@/styles/poster.css";
import "@/styles/home.css";
import "@/styles/widgets.css";
import "@/styles/carousel.css";

/** Every outline is on the page once. These are the poster's and the widgets'. */
const FIRST_FORMS: readonly MaterialShapeName[] = [POSTER_FORMS[0], ...WIDGET_FORMS];
const PROJECT_FORMS: ReadonlySet<MaterialShapeName> = new Set(getFeaturedProjects().map((project) => projectForm(project).form).filter((form) => !FIRST_FORMS.includes(form)));

export function HomePage({ leetCodeStats = null, contributions = null }: { leetCodeStats?: LeetCodeStats | null; contributions?: number | null } = {}) {
  return (
    <>
      <Poster />
      <HomeIntro />

      <Widgets leetCodeStats={leetCodeStats} contributions={contributions} />

      <FormOutlines names={PROJECT_FORMS} size={1000} />
      <SelectedProjects />

      {skills.length ? (
        <section className="skills-section page-width section-space" data-later="" aria-labelledby="skills-heading">
          <div className="tools-panel" data-tile="primary" data-reveal>
            <FormOutlines names={TOOL_FORMS.filter((form) => !PROJECT_FORMS.has(form) && !FIRST_FORMS.includes(form))} size={200} />
            <div className="tools-head">
              <h2 id="skills-heading">{homeCopy.skills.title}</h2>
              <p>{homeCopy.skills.description}</p>
              <Link className="button button--medium m3-state" href="/skills">
                {homeCopy.skills.linkLabel}
                <Icon name="arrow-right" />
              </Link>
            </div>
            <MovingTools rows={toolRows(skillCategories)} />
            {/* All of it in words, for who does not see the rows. */}
            <dl className="sr-only">
              {skills.map((group) => <div key={group.id}><dt>{group.name}</dt><dd>{group.overview}</dd></div>)}
            </dl>
          </div>
        </section>
      ) : null}

      <section className="statement-section page-width section-space" data-later="" aria-label="Interactive design philosophy" data-reveal>
        <SVGMaskEffectDemo />
      </section>
    </>
  );
}
