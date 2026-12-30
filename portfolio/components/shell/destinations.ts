import type { IconName } from "@/components/icon";
import { navigation } from "@/content/profile";

export interface Destination {
  href: string;
  label: string;
  icon: IconName;
  /** Second line in the More sheet. */
  detail?: string;
}

type Href = (typeof navigation)[number]["href"];

const icons: Record<Href, IconName> = {
  "/": "home",
  "/projects": "layers",
  "/about": "user",
  "/skills": "code",
  "/achievements": "trophy",
  "/contact": "mail",
};

/** The one list of destinations. The two rails, the bottom bar and the More sheet all read from it. */
export const destinations: readonly Destination[] = navigation.map(({ href, label }) => ({ href, label, icon: icons[href] }));

const pick = (href: Href) => destinations.find((destination) => destination.href === href)!;

/** The bottom bar and the rail on medium have room for four destinations and the More button. */
export const barDestinations: readonly Destination[] = [pick("/"), pick("/projects"), pick("/about"), pick("/achievements")];

/** What the More button leads to. */
export const moreDestinations: readonly Destination[] = [
  { ...pick("/skills"), detail: "Technical capabilities & focus" },
  { ...pick("/contact"), detail: "Get in touch or start a project" },
  { href: "/resume", label: "Resume", icon: "file", detail: "Experience and credentials" },
];

export function isCurrentDestination(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}
