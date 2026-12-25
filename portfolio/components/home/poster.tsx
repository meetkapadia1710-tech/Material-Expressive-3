import { FormOutlines } from "@/components/motion/material-form";
import { IconLink } from "@/components/ui/icon-button";
import { homeCopy, profile } from "@/content/profile";
import { POSTER_FORMS } from "@/lib/home-forms";
import { Icon } from "../icon";
import { PosterShape } from "./poster-shape";

/** The first screen of Home: the name as large as it fits, on a color, and over it a form that never rests. */
export function Poster() {
  const name = `${profile.displayName}.`;
  return (
    <section className="hero" aria-labelledby="hero-heading" data-whole data-lean="40">
      <FormOutlines names={[POSTER_FORMS[0]]} size={2000} />
      <p className="hero-eyebrow">
        <span className="hero-greeting-part">{homeCopy.eyebrow}</span>
        <span className="location">{profile.location.label}</span>
      </p>
      <div className="hero-name">{name}</div>
      <h1 id="hero-heading">{profile.headline}</h1>
      <div className="hero-actions">
        <a className="button button-primary button--medium m3-state" href={homeCopy.workCta.href}>
          {homeCopy.workCta.label}
          <Icon name="arrow-right" />
        </a>
        <IconLink
          icon="file"
          variant="outlined"
          size="medium"
          square
          href={homeCopy.resumeCta.href}
          aria-label={`${homeCopy.resumeCta.label}, Meet Kapadia's resume and credentials`}
          data-tooltip={homeCopy.resumeCta.label}
        />
        <IconLink icon="mail" variant="outlined" size="medium" square href={homeCopy.contactCta.href} aria-label={homeCopy.contactCta.label} data-tooltip={homeCopy.contactCta.label} />
      </div>
      <PosterShape name={name} />
      <span data-whole-end hidden />
    </section>
  );
}
