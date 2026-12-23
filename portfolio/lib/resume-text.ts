import type { Resume, ResumeEntry } from "@/lib/resume";

function entryText({ title, detail, subtitle, highlight, text, points = [], tools = [], links = [] }: ResumeEntry) {
  return [
    detail ? `${title} | ${detail}` : title,
    [subtitle, highlight].filter(Boolean).join(" · "),
    ...[text, ...points].filter(Boolean).map((line) => `• ${line}`),
    tools.length ? `• ${tools.join(", ")}` : "",
    ...links.map(({ label, url }) => `• ${label}: ${url}`),
  ].filter(Boolean).join("\n");
}

/** The whole resume as plain text, for forms and systems that only read text. */
export function resumeText({ name, location, contacts, codingLine, sections }: Resume) {
  const email = contacts.find(({ id }) => id === "email");
  const profiles = contacts.filter(({ id }) => id !== "email");
  return [
    [name.toUpperCase(), [location, email?.text].filter(Boolean).join(" | "), profiles.map(({ label, href }) => `${label}: ${href}`).join(" | "), codingLine].filter(Boolean).join("\n"),
    ...sections.map((section) => `${section.title.toUpperCase()}\n${
      section.plain
      ?? section.facts?.map(({ label, value }) => `• ${label}: ${value}`).join("\n")
      ?? section.entries?.map(entryText).join("\n\n")
      ?? ""
    }`),
  ].join("\n\n");
}
