"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { links } from "@/content/links";
import { homeCopy, profile } from "@/content/profile";
import { getCurrentlyBuildingProject, getFeaturedProjects, getProjectBySlug } from "@/content/projects";
import { skills } from "@/content/skills";
import type { LeetCodeStats } from "@/lib/leetcode";
import { Icon } from "../icon";
import { MorphingShape, type ShapeName } from "../motion/morphing-shape";
import dynamic from "next/dynamic";
import { useLanyardTheme } from "../motion/lanyard-theme";

/** What each number's shape turns into for a moment when it is first seen. */
const statShapes: Record<HomeStat["id"], { shape: ShapeName; viewShape: ShapeName }> = {
  leetcode: { shape: "cookie", viewShape: "clover" },
  projects: { shape: "circle", viewShape: "cookie" },
  cgpa: { shape: "clover", viewShape: "circle" },
};

const Lanyard = dynamic(() => import("../motion/Lanyard"), {
  ssr: false,
  loading: () => <div className="lanyard-inspect-loading" aria-hidden="true" />,
});
import { SVGMaskEffectDemo } from "@/components/ui/svg-mask-effect";
import { FilterChip } from "@/components/ui/filter-chip";
import { IconButton, IconLink } from "@/components/ui/icon-button";
import { closeDialog, Modal } from "@/components/ui/modal";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { useDialogSource } from "@/lib/grow-from-source";
import { getHomeStats, type HomeStat } from "@/lib/home-stats";
import { getProjectCategories } from "@/lib/project-catalog";
import { projectColumns } from "@/lib/project-grid";
import { AvailabilityCard } from "./availability-card";
import { ProjectCard } from "./project-card";

function InspectLanyard() {
  const lanyardTheme = useLanyardTheme();
  return (
    <Lanyard
      frontImage={lanyardTheme.frontImage}
      backImage={lanyardTheme.backImage}
      strapImage={lanyardTheme.strapImage}
      imageFit="cover"
      cardColor={lanyardTheme.cardColor}
      orientation="portrait"
      finish="glossy"
      cornerRadius={0.3}
      size={0.65}
      anchor="center"
      strapLength={0.5}
      strapColor={lanyardTheme.strapColor}
      strapWidth={0.65}
      metal="silver"
      gravity={1}
      damping={0.5}
      elasticity={0.5}
      breeze={0.5}
      interactive
      intro
    />
  );
}

export function HomePage({ leetCodeStats = null }: { leetCodeStats?: LeetCodeStats | null } = {}) {
  const featured = getFeaturedProjects();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [inspectBadge, setInspectBadge] = useState<boolean>(false);
  const badgeSource = useDialogSource();

  const categories = useMemo(() => ["all", ...getProjectCategories(featured)], [featured]);

  const visibleProjects = useMemo(() => {
    if (activeCategory === "all") return featured;
    return featured.filter((p) => p.category === activeCategory);
  }, [featured, activeCategory]);

  const currentlyBuildingProject = getCurrentlyBuildingProject();
  const rawBuildingStatus = homeCopy.buildingStatus;

  const buildingStatus = useMemo(() => {
    if (!currentlyBuildingProject) return null;
    const tag = rawBuildingStatus?.tag || "Currently building";
    const project = currentlyBuildingProject.name;
    const desc = currentlyBuildingProject.statusDetail ?? currentlyBuildingProject.tagline ?? "";
    const publicProject = getProjectBySlug(currentlyBuildingProject.slug);
    const href = publicProject && publicProject.visibility === "public"
      ? `/projects/${currentlyBuildingProject.slug}`
      : null;
    return { tag, project, desc, href };
  }, [rawBuildingStatus, currentlyBuildingProject]);

  const stats = getHomeStats({ projects: featured, leetCodeStats, education: profile.education });
  const columns = projectColumns(visibleProjects.length);

  return (
    <>
      <section className="hero page-width" aria-labelledby="hero-heading" data-whole>
        <div className="hero-heading">
          {buildingStatus ? (
            buildingStatus.href ? (
              <Link
                href={buildingStatus.href}
                className="hero-building-banner"
                data-shape-scope
                aria-label={`${buildingStatus.tag} ${buildingStatus.project}, ${buildingStatus.desc}. Open project.`}
              >
                <span className="hero-building-leading" aria-hidden="true">
                  <MorphingShape
                    className="hero-building-shape"
                    shape="roundedSquare"
                    hoverShape="scalloped"
                    focusShape="blob"
                    pressShape="circle"
                  >
                    <Icon name="code" className="hero-building-icon" />
                  </MorphingShape>
                </span>
                <span className="hero-building-text">
                  <span className="hero-building-label">{buildingStatus.tag}</span>{" "}
                  <span className="hero-building-heading">
                    <strong className="hero-building-name">{buildingStatus.project}</strong>{" "}
                    {buildingStatus.desc ? (
                      <span className="hero-building-desc" data-intentional-truncation>{buildingStatus.desc}</span>
                    ) : null}
                  </span>
                </span>
                <span className="hero-building-trailing" aria-hidden="true">
                  <span className="hero-building-arrow-box">
                    <Icon name="arrow-up-right" className="hero-building-arrow" />
                  </span>
                </span>
              </Link>
            ) : (
              <div
                className="hero-building-banner hero-building-banner--static"
                role="status"
                aria-label={`${buildingStatus.tag} ${buildingStatus.project}, ${buildingStatus.desc}.`}
              >
                <span className="hero-building-leading" aria-hidden="true">
                  <MorphingShape
                    className="hero-building-shape"
                    shape="roundedSquare"
                  >
                    <Icon name="code" className="hero-building-icon" />
                  </MorphingShape>
                </span>
                <span className="hero-building-text">
                  <span className="hero-building-label">{buildingStatus.tag}</span>{" "}
                  <span className="hero-building-heading">
                    <strong className="hero-building-name">{buildingStatus.project}</strong>{" "}
                    {buildingStatus.desc ? (
                      <span className="hero-building-desc" data-intentional-truncation>{buildingStatus.desc}</span>
                    ) : null}
                  </span>
                </span>
              </div>
            )
          ) : null}

          <p className="eyebrow hero-eyebrow">
            <span className="hero-greeting-part">{homeCopy.eyebrow}</span>
            <span className="location">{profile.location.label}</span>
          </p>
          <p className="hero-name">{profile.displayName}<span aria-hidden="true">.</span></p>
          <h1 id="hero-heading">{profile.headline}</h1>
        </div>

        {/* The page's one hero moment. It sits before the actions, as it does on a phone.
            The words lie on the shape, not in it: it turns and leans, they stay. */}
        <div className="hero-art-frame">
          <div className="hero-art" data-lean>
            <MorphingShape
              className="bloom"
              interactive
              label={`${homeCopy.illustration.center} ${homeCopy.illustration.emphasis} Change the shape`}
              shape="cookie"
              hoverShape="cookie"
              focusShape="circle"
              pressShape="roundedSquare"
              selectedShape="clover"
              scrollShape="clover"
            />
            <span className="art-message" aria-hidden="true" data-lean-still>
              {homeCopy.illustration.center}<br />
              <em>{homeCopy.illustration.emphasis}</em>
            </span>
          </div>
        </div>

        <div className="hero-actions">
          <a className="button button-primary button--large m3-state" href={homeCopy.workCta.href}>
            {homeCopy.workCta.label}
            <Icon name="arrow-right" />
          </a>
          <Link
            className="button button-secondary button--medium m3-state"
            href={homeCopy.resumeCta.href}
            aria-label={`${homeCopy.resumeCta.label}, Meet Kapadia's resume and credentials`}
          >
            <Icon name="file" />
            <span>{homeCopy.resumeCta.label}</span>
          </Link>
          <Link className="button button-secondary button--medium m3-state" href={homeCopy.contactCta.href}>
            <Icon name="mail" />
            {homeCopy.contactCta.label}
          </Link>
          {links.github.href ? (
            <IconLink
              icon="github"
              variant="tonal"
              size="medium"
              href={links.github.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${homeCopy.githubCta.label} (opens in new tab)`}
            />
          ) : null}
          {links.linkedin.href ? (
            <IconLink
              icon="linkedin"
              variant="tonal"
              size="medium"
              href={links.linkedin.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Connect with Meet Kapadia on LinkedIn (opens in new tab)"
            />
          ) : null}
        </div>

        <div className="hero-text">
          {profile.description ? <p className="hero-description">{profile.description}</p> : null}
          {profile.heroLabels.length ? (
            <ul className="hero-labels">
              {profile.heroLabels.slice(0, 4).map((label) => <li key={label} className="m3-tag m3-tag--quiet">{label}</li>)}
            </ul>
          ) : null}
        </div>

        <div className="hero-more">
          <p>{homeCopy.introduction}</p>
          <button
            type="button"
            className="button button-text button--small m3-state"
            onClick={(event) => { badgeSource.from(event.currentTarget); setInspectBadge(true); }}
            aria-haspopup="dialog"
          >
            <Icon name="spark" />
            <span>Inspect 3D Pass</span>
          </button>
        </div>
        <span data-whole-end hidden />
      </section>

      <div className="home-facts page-width">
        {profile.availability.open ? <AvailabilityCard /> : null}
        {stats.length ? (
          <section className="stat-section" aria-label="Key numbers">
            <dl className="stat-group" style={{ "--stat-count": stats.length } as CSSProperties}>
              {stats.map((stat, index) => (
                <div key={stat.id} className={`stat-tile stat-tile--${stat.id}`} data-reveal>
                  <dt>{stat.label}</dt>
                  <dd className="stat-value"><MorphingShape className="stat-shape" {...statShapes[stat.id]} morphOnView="return" order={index} />{stat.value}</dd>
                  <dd className="stat-detail">{stat.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
      </div>

      {/* Selected Projects with Interactive Filter Bar */}
      {featured.length ? (
        <section id="selected-projects" className="projects-section page-width section-space" aria-labelledby="projects-heading">
          <div className="section-header" data-reveal>
            <div>
              <p className="eyebrow">{homeCopy.projects.eyebrow}</p>
              <h2 id="projects-heading">{homeCopy.projects.title}</h2>
              <p className="section-description">{homeCopy.projects.description}</p>
            </div>
            <Link className="text-link section-link" href="/projects">
              {homeCopy.projects.allLabel}
              <Icon name="arrow-up-right" />
            </Link>
          </div>

          <ScrollFade className="home-project-filters" role="group" aria-label="Filter selected projects by category" data-reveal>
            {categories.map((cat) => {
              const count = cat === "all" ? featured.length : featured.filter((p) => p.category === cat).length;
              const label = cat === "all" ? "All Featured" : cat;
              const isActive = activeCategory === cat;
              return (
                <FilterChip key={cat} selected={isActive} onClick={() => setActiveCategory(cat)}>
                  <span>{label}</span>
                  <span className="home-filter-count">{count}</span>
                </FilterChip>
              );
            })}
          </ScrollFade>

          <div className="project-grid">
            {visibleProjects.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} columns={columns[index]} lead={index === 0 && activeCategory === "all"} />
            ))}
          </div>
        </section>
      ) : null}

      {skills.length ? (
        <section className="skills-section page-width section-space" aria-labelledby="skills-heading">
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

      <section className="statement-section page-width section-space" aria-label="Interactive design philosophy" data-reveal>
        <SVGMaskEffectDemo />
      </section>

      <section className="contact-section page-width section-space" aria-labelledby="contact-heading">
        <div className="contact-panel" data-reveal>
          <div>
            <p className="eyebrow">{homeCopy.contact.eyebrow}</p>
            <h2 id="contact-heading">{homeCopy.contact.title}</h2>
          </div>
          <div className="contact-action">
            {homeCopy.contact.description ? <p>{homeCopy.contact.description}</p> : null}
            {links.email.href ? (
              <a className="button button-dark button--medium m3-state" href={links.email.href}>
                <Icon name="mail" />
                {homeCopy.contact.emailLabel}
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* 3D Lanyard Pass Interactive Modal */}
      <Modal open={inspectBadge} source={badgeSource} labelledBy="lanyard-modal-title" className="lanyard-inspect-dialog" onClose={() => setInspectBadge(false)}>
        <header className="m3-dialog-header">
          <div>
            <h2 id="lanyard-modal-title" className="m3-dialog-title">Meet Kapadia · M3 Interactive Pass</h2>
            <p className="m3-dialog-supporting">Physics-simulated 3D badge · Drag to swing or grab edge to flip</p>
          </div>
          <IconButton icon="close" aria-label="Close 3D badge viewer" onClick={closeDialog} />
        </header>
        <div className="lanyard-inspect-canvas-wrapper">
          <InspectLanyard />
        </div>
        <footer className="lanyard-inspect-footer">
          <span><Icon name="spark" /> Material 3 Expressive Physical Motion</span>
          <button type="button" className="button button-secondary" onClick={closeDialog}>
            Close Viewer
          </button>
        </footer>
      </Modal>
    </>
  );
}
