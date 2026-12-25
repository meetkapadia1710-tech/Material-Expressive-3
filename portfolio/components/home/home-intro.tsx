import { Fragment } from "react";
import Link from "next/link";
import { IconLink } from "@/components/ui/icon-button";
import { links } from "@/content/links";
import { homeCopy, profile } from "@/content/profile";
import { getCurrentlyBuildingProject, getProjectBySlug } from "@/content/projects";
import { Icon } from "../icon";
import { MorphingShape } from "../motion/morphing-shape";
import { InspectPass } from "./inspect-pass";

function getBuildingStatus() {
  const current = getCurrentlyBuildingProject();
  if (!current) return null;
  return {
    tag: homeCopy.buildingStatus?.tag || "Currently building",
    project: current.name,
    desc: current.statusDetail ?? current.tagline ?? "",
    href: getProjectBySlug(current.slug)?.visibility === "public" ? `/projects/${current.slug}` : null,
  };
}

/** Who this is, below the poster. */
export function HomeIntro() {
  const buildingStatus = getBuildingStatus();
  return (
    <div className="home-intro page-width">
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
      <p className="home-intro-title">{homeCopy.introduction.split(/(?<=\.) /).map((sentence) => <Fragment key={sentence}><span>{sentence}</span> </Fragment>)}</p>
      <div className="home-intro-words">
        {profile.description ? <p className="hero-description">{profile.description}</p> : null}
      </div>
      <div className="home-intro-more">
        {profile.heroLabels.length ? (
          <ul className="hero-labels">
            {profile.heroLabels.slice(0, 4).map((label) => <li key={label} className="m3-tag m3-tag--quiet">{label}</li>)}
          </ul>
        ) : null}
        <div className="home-intro-links">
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
          <InspectPass />
        </div>
      </div>
    </div>
  );
}
