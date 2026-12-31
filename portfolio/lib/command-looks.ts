import { destinations } from "@/components/shell/destinations";
import type { IconName } from "@/components/icon";
import type { CommandItem } from "./command-search";
import { projectForm, projectIcon } from "./project-identity";
import type { MaterialShapeName } from "./shapes/material-shapes";

export interface CommandLook { form: MaterialShapeName; change: MaterialShapeName; icon: IconName; color: "primary" | "secondary" | "tertiary" | "tertiary-soft" | "inverse" }

/** Each page has the form that it opens with. */
const pages: Record<string, Omit<CommandLook, "icon">> = {
  "/": { form: "cookie9", change: "sunny", color: "primary" },
  "/projects": { form: "cookie12", change: "flower", color: "secondary" },
  "/about": { form: "clover4", change: "cookie4", color: "tertiary" },
  "/skills": { form: "gem", change: "cookie6", color: "tertiary-soft" },
  "/achievements": { form: "sunny", change: "cookie7", color: "inverse" },
  "/contact": { form: "softBurst", change: "cookie9", color: "primary" },
};
const actions: Record<string, IconName> = {
  "action:copy-email": "copy", "action:github": "github", "action:linkedin": "linkedin", "action:resume": "file",
  "action:theme": "sun", "action:sound": "volume", "action:haptics": "haptic",
};

/** The form, the icon and the color that something has in the search window. A project has its own colors on top. */
export function commandLook(item: CommandItem): CommandLook {
  if (item.project) return { ...projectForm(item.project), icon: projectIcon(item.project), color: "primary" };
  if (item.action || item.id.startsWith("action:")) return { form: "cookie4", change: "clover4", icon: actions[item.id] ?? "arrow-right", color: "inverse" };
  const page = item.href && pages[item.href];
  if (page && item.href) return { ...page, icon: destinations.find(({ href }) => href === item.href)?.icon ?? "arrow-right" };
  if (item.id.startsWith("skill:")) return { ...pages["/skills"], icon: "code", color: "tertiary" };
  return { ...pages["/achievements"], icon: "chart" };
}
