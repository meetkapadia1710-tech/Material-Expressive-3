import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";
import { Stage } from "@/components/ui/stage";
import { contactCopy as copy } from "@/content/contact";
import { links } from "@/content/links";
import { contactForm, TOPIC_REST, topicLooks } from "@/lib/contact-looks";
import { Availability, CopyAddress } from "./contact-details";
import { ContactForm } from "./contact-form";
import { ContactTopic, TopicArt } from "./contact-topic";
import styles from "./contact-page.module.css";

const profiles = [links.github, links.linkedin].filter((link) => link.href && link.verification !== "unverified");
const [opening, idea] = copy.titleParts;

/** Behind the icon a shape appears and changes when its row is hovered, focused or pressed. */
const LinkMark = ({ icon }: { icon: IconName }) => (
  <span className={styles.mark}>
    <MorphingShape className={styles.markShape} plain shape="circle" hoverShape="cookie" focusShape="cookie" pressShape="clover" />
    <Icon name={icon} filled />
  </span>
);

export function ContactPage() {
  const { email } = links;
  return (
    <article className={`page-width ${styles.page}`}>
      <ContactTopic>
        <Stage page="contact" {...contactForm} art={<TopicArt />} artForms={[TOPIC_REST, ...Object.values(topicLooks).map(({ form }) => form)]} growing>
          <header>
            <h1>{opening} <span>{idea}</span></h1>
            <p>{copy.invitation}</p>
          </header>
          <ContactForm />
        </Stage>
      </ContactTopic>
      <aside className={styles.aside} data-later="once" aria-label="Contact details and social profiles">
        <h2 className="m3-list-title">{copy.linksTitle}</h2>
        <ul className={`m3-list ${styles.links}`}>
          {email.value && email.href ? (
            <li className={styles.email}>
              <a className="m3-list-item m3-state" href={email.href} data-shape-scope>
                <LinkMark icon="mail" />
                <span className="m3-list-text"><small>{email.label}</small><span id="contact-address">{email.value}</span></span>
              </a>
              <CopyAddress address={email.value} addressId="contact-address" />
            </li>
          ) : null}
          {profiles.map((link) => (
            <li key={link.id}>
              <a className="m3-list-item m3-state" href={link.href ?? undefined} target="_blank" rel="noreferrer" data-shape-scope>
                <LinkMark icon={link.id === "github" ? "github" : "linkedin"} />
                <span className="m3-list-text"><small>{link.label}</small><span>{link.value}</span></span>
                <Icon name="arrow-up-right" />
              </a>
            </li>
          ))}
        </ul>
        <Link className="button button-text button--small m3-state" href="/resume">{copy.resume}<Icon name="arrow-right" /></Link>
        <Availability />
      </aside>
    </article>
  );
}
