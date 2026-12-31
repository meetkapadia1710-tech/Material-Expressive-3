import type { MaterialShapeName } from "./shapes/material-shapes";

export interface TopicLook {
  /** What its round button becomes when it is picked, and the large form on the page's color with it. */
  form: MaterialShapeName;
  /** What the large one turns into under the mouse. */
  change: MaterialShapeName;
}

/** What Contact looks like while nothing is picked. */
export const contactForm = { form: "cookie12", change: "softBurst" } as const satisfies TopicLook;
/** What the button of a topic is before it is picked. */
export const TOPIC_REST = "circle" satisfies MaterialShapeName;

/** Every topic of content/contact.ts. Its colors are in contact-page.module.css. */
export const topicLooks: Readonly<Record<string, TopicLook>> = {
  internship: { form: "clover4", change: "cookie4" },
  collaboration: { form: "softBurst", change: "sunny" },
  chat: { form: "cookie9", change: "flower" },
  repograde: { form: "puffyDiamond", change: "gem" },
  meetos: { form: "cookie4", change: "clover4" },
};
