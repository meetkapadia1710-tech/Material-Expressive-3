import Link from "next/link";
import { SVGMaskEffectDemo } from "@/components/ui/svg-mask-effect";
import { homeCopy } from "@/content/profile";
import { skills } from "@/content/skills";
import type { LeetCodeStats } from "@/lib/leetcode";
import { Icon } from "../icon";
import { HomeIntro } from "./home-intro";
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
          <div className="skills-panel" data-reveal>
            <div className="skills-intro">
              <p className="eyebrow">{homeCopy.skills.eyebrow}</p>
              <h2 id="skills-heading">{homeCopy.skills.title}</h2>
              <p className="section-description">{homeCopy.skills.description}</p>
              <Link className="button button-dark button--medium m3-state" href="/skills">
                {homeCopy.skills.linkLabel}
                <Icon name="arrow-right" />
              </Link>
            </div>
            <dl className="skills-overview">
              {skills.map((group) => (
                <div className="skill-row" key={group.id} data-reveal>
                  <dt>{group.name}</dt>
                  <dd>{group.overview}</dd>
                </div>
              ))}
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
