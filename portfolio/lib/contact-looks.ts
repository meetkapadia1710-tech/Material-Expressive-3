import type { MaterialShapeName } from "./shapes/material-shapes";

export interface TopicLook {
  /** What its button becomes when it is picked, and the large form on the page's color with it. */
  form: MaterialShapeName;
  /** What the button is before that, and what the large one turns into under the mouse. */
  change: MaterialShapeName;
}

/** What Contact looks like while nothing is picked. */
export const contactForm = { form: "cookie12", change: "softBurst" } as const satisfies TopicLook;
/** The button that sends: at rest, under the mouse, and while it sends. */
export const sendForms = { rest: "cookie12", hover: "softBurst", busy: "circle" } as const satisfies Record<string, MaterialShapeName>;

/** Every topic of content/contact.ts. Its colors are in contact-page.module.css. */
export const topicLooks: Readonly<Record<string, TopicLook>> = {
  internship: { form: "clover4", change: "cookie4" },
  collaboration: { form: "softBurst", change: "sunny" },
  chat: { form: "cookie9", change: "flower" },
  repograde: { form: "puffyDiamond", change: "gem" },
  meetos: { form: "cookie4", change: "clover4" },
};

/** Every form that stands on the page at some time. */
export const contactForms: readonly MaterialShapeName[] = [...Object.values(sendForms), ...Object.values(topicLooks).flatMap(({ form, change }) => [form, change])];
