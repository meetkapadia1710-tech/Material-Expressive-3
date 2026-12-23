import { CopyEmail } from "./interface-controls";
import { footerLinkIds, links } from "@/content/links";
import { profile, siteCopy } from "@/content/profile";
import { Icon, type IconName } from "./icon";

type FooterLinkId = (typeof footerLinkIds)[number];

const icons: Record<FooterLinkId, IconName> = { github: "github", linkedin: "linkedin", email: "mail" };

function FooterLink({ id }: { id: FooterLinkId }) {
  const link = links[id];
  if (!link.href) return null;
  return <li>
    <a href={link.href} className="footer-link m3-state" target="_blank" rel="noopener noreferrer">
      <Icon name={icons[id]} />
      <span>{link.label}</span>
      {link.verification === "unverified" ? <span className="verification-label">{siteCopy.unverified}</span> : null}
      <Icon name="arrow-up-right" />
    </a>
  </li>;
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <p className="footer-name">{profile.name}</p>
        <p className="footer-note">{siteCopy.footerNote}</p>
      </div>
      <nav aria-labelledby="footer-links-title">
        <p id="footer-links-title" className="footer-heading">{siteCopy.footerLabel}</p>
        <div className="footer-groups">
          <ul>{footerLinkIds.filter((id) => id !== "email").map((id) => <FooterLink key={id} id={id} />)}</ul>
          <ul>
            <FooterLink id="email" />
            {links.email.value ? <li><CopyEmail email={links.email.value} className="footer-link m3-state" icon="copy" /></li> : null}
          </ul>
        </div>
      </nav>
    </footer>
  );
}
