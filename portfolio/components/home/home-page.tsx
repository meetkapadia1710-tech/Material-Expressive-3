import Link from "next/link";
import { SVGMaskEffectDemo } from "@/components/ui/svg-mask-effect";
import { homeCopy } from "@/content/profile";
import { skillCategories, skills } from "@/content/skills";
import type { LeetCodeStats } from "@/lib/leetcode";
import { TOOL_FORMS, toolRows } from "@/lib/tool-rows";
import { Icon } from "../icon";
import { FormOutlines } from "../motion/material-form";
import { HomeIntro } from "./home-intro";
import { MovingTools } from "./moving-tools";
import { Poster } from "./poster";
import { SelectedProjects } from "./selected-projects";
import { Widgets } from "./widgets";
import "@/styles/poster.css";
import "@/styles/home.css";
import "@/styles/widgets.css";
import "@/styles/carousel.css";

export function HomePage({ leetCodeStats = null, contributions = null }: { leetCodeStats?: LeetCodeStats | null; contributions?: number | null } = {}) {
  return (
    <>
      <Poster />
      <HomeIntro />

      <Widgets leetCodeStats={leetCodeStats} contributions={contributions} />

      <SelectedProjects />

      {skills.length ? (
        <section className="skills-section page-width section-space" data-later="" aria-labelledby="skills-heading">
          <div className="tools-panel" data-tile="primary" data-reveal>
            <FormOutlines names={TOOL_FORMS} size={200} />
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
