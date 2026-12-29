"use client";

import { usePathname } from "next/navigation";
import { footerLinkIds, links } from "@/content/links";
import { interfaceCopy } from "@/content/interface";
import { profile, siteCopy } from "@/content/profile";
import { Icon, type IconName } from "./icon";
import { useCopyEmail } from "./interface-controls";
import { PageEnd, type EndLook } from "./page-end";

type FooterLinkId = (typeof footerLinkIds)[number];

const icons: Record<FooterLinkId, IconName> = { github: "github", linkedin: "linkedin", email: "mail" };

/**
 * The pages that end in color: the pair a page begins with (styles/stage.css) and a form that has
 * its outline on that page. A project ends with the next one, and Contact is where the end leads to.
 */
export const pageEnds: Readonly<Record<string, EndLook>> = {
  "/": { colors: "projects", form: "cookie12", change: "flower", text: profile.internshipTarget },
  "/projects": { colors: "projects", form: "cookie9", change: "flower" },
  "/about": { colors: "about", form: "clover4", change: "cookie4" },
  "/skills": { colors: "skills", form: "cookie4", change: "clover4" },
  "/achievements": { colors: "achievements", form: "sunny", change: "cookie7" },
  "/resume": { colors: "resume", form: "gem", change: "cookie6" },
};

function FooterLink({ id }: { id: FooterLinkId }) {
  const link = links[id];
  if (!link.href) return null;
  return <li>
    <a href={link.href} className="footer-link m3-state" target="_blank" rel="noopener noreferrer">
      <Icon name={icons[id]} />
      <span>{link.label}</span>
      <Icon name="arrow-up-right" />
    </a>
  </li>;
}

function CopyEmail({ email }: { email: string }) {
  const { copied, copyAddress, field } = useCopyEmail(email);
  return <><button type="button" className="footer-link m3-state" onClick={copyAddress}><Icon name={copied ? "check" : "copy"} /><span>{copied ? interfaceCopy.copied : interfaceCopy.copyEmail}</span></button>{field}</>;
}

function QuietFooter() {
  return (
    <div className="footer-quiet">
      <div>
        <p className="footer-name">{profile.name}</p>
        <p className="footer-note">{siteCopy.footerNote}</p>
      </div>
      <nav aria-labelledby="footer-links-title" data-whole>
        <p id="footer-links-title" className="footer-heading">{siteCopy.footerLabel}</p>
        <div className="footer-groups">
          <ul>{footerLinkIds.filter((id) => id !== "email").map((id) => <FooterLink key={id} id={id} />)}</ul>
          <ul>
            <FooterLink id="email" />
            {links.email.value ? <li><CopyEmail email={links.email.value} /></li> : null}
          </ul>
        </div>
        <span data-whole-end hidden />
      </nav>
    </div>
  );
}

export function SiteFooter() {
  const path = usePathname();
  const end = pageEnds[path];
  // New on every page. What stays while the page changes counts as something that jumped (CLS), even if nobody has seen it.
  return <footer key={path} className="site-footer" data-later={end ? "" : "phone"}>{end ? <PageEnd {...end} /> : <QuietFooter />}</footer>;
}
