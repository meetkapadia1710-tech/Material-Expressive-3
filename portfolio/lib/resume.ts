import { certifications, experience } from "@/content/achievements";
import { links } from "@/content/links";
import { aboutCopy, profile } from "@/content/profile";
import { getFeaturedProjects } from "@/content/projects";
import { resumeCopy as copy } from "@/content/resume";
import { skillCategories } from "@/content/skills";
import { isRealCredentialId } from "@/lib/achievements";
import { buildResumeCodingLines, formatAsOfDate, type ResumeCodingStatsLike } from "@/lib/coding-stats-core";

/** Everything the resume says. The page, the print, the PDF and the copied text are all made from this. */
export type Resume = {
  name: string;
  headline: string;
  location: string;
  contacts: { id: "email" | "github" | "linkedin"; label: string; text: string; href: string }[];
  /** One line about LeetCode for the head of the plain text. */
  codingLine: string;
  sections: ResumeSection[];
};
export type ResumeSection = {
  id: string;
  title: string;
  entries?: ResumeEntry[];
  facts?: { label: string; value: string }[];
  /** Fuller lines for the plain text, in place of the facts. */
  plain?: string;
};
export type ResumeEntry = {
  id: string;
  title: string;
  /** A date or a category, at the end of the title's line. */
  detail?: string | null;
  subtitle?: string | null;
  /** The part of the subtitle to find first. */
  highlight?: string | null;
  text?: string | null;
  points?: readonly string[];
  tools?: readonly string[];
  /** For the PDF and the text, which are read away from this site. */
  links?: { label: string; url: string }[];
};

const RESUME_PROJECTS = 4;
const TOOLS_PER_PROJECT = 8;
const withoutProtocol = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "");

export function buildResume(stats: ResumeCodingStatsLike | null = null): Resume {
  const { education } = profile;
  const { leetcode, codechef, geeksforgeeks } = stats ?? {};
  const coding = buildResumeCodingLines(stats);
  const cgpa = education.cgpa === null ? null : `${copy.cgpa}: ${education.cgpa}${education.cgpaScale === null ? "" : ` / ${education.cgpaScale}`}`;
  const facts = [
    leetcode ? { label: "LeetCode", value: `${leetcode.total} solved (${leetcode.easy.count} Easy, ${leetcode.medium.count} Medium, ${leetcode.hard.count} Hard)` } : null,
    codechef ? { label: "CodeChef", value: `${codechef.rating} rating (${codechef.handle}, checked by hand on ${formatAsOfDate(codechef.checkedAt)})` } : null,
    geeksforgeeks ? { label: "GeeksforGeeks", value: `${geeksforgeeks.problemsSolved} solved, ${geeksforgeeks.score} score (${geeksforgeeks.username})` } : null,
  ].filter((fact) => fact !== null);

  return {
    name: profile.name,
    headline: profile.headline,
    location: profile.location.label,
    contacts: [
      links.email.value && links.email.href ? { id: "email" as const, label: links.email.label, text: links.email.value, href: links.email.href } : null,
      links.github.href ? { id: "github" as const, label: links.github.label, text: withoutProtocol(links.github.href), href: links.github.href } : null,
      links.linkedin.href ? { id: "linkedin" as const, label: links.linkedin.label, text: withoutProtocol(links.linkedin.href), href: links.linkedin.href } : null,
    ].filter((contact) => contact !== null),
    codingLine: coding.headerLine,
    sections: [
      {
        id: "education",
        title: copy.sections.education,
        entries: [
          { id: "university", title: education.institution, detail: `${education.startYear} – ${education.endYear}`, subtitle: `${education.degree} in ${education.field}`, highlight: cgpa },
          ...aboutCopy.schools.map((school) => ({ id: school.id, title: school.institution, detail: school.yearLabel, subtitle: `${school.qualification}, ${school.classLevel}`, highlight: school.score })),
        ],
      },
      {
        id: "experience",
        title: copy.sections.experience,
        entries: experience.map((item) => ({ id: item.id, title: item.title, detail: item.dateLabel, subtitle: item.organization, text: item.description })),
      },
      {
        id: "projects",
        title: copy.sections.projects,
        entries: getFeaturedProjects().slice(0, RESUME_PROJECTS).map((project) => ({
          id: project.slug,
          title: project.name,
          detail: project.category,
          text: project.tagline,
          points: project.features ?? [],
          tools: project.stack?.slice(0, TOOLS_PER_PROJECT) ?? [],
          links: [
            ...project.liveLinks?.map(({ label, url }) => ({ label, url })) ?? (project.liveUrl ? [{ label: copy.live, url: project.liveUrl }] : []),
            ...project.repoUrl ? [{ label: copy.repository, url: project.repoUrl }] : [],
          ],
        })),
      },
      facts.length
        ? { id: "coding", title: copy.sections.coding, facts, plain: coding.sectionText }
        : { id: "coding", title: copy.sections.coding, entries: [{ id: "none", title: copy.noCodingStats }], plain: coding.sectionText },
      {
        id: "certifications",
        title: copy.sections.certifications,
        entries: certifications.map((item) => ({
          id: item.id,
          title: item.title,
          detail: item.dateLabel,
          subtitle: [item.organization, isRealCredentialId(item.credentialId) ? `${copy.credentialId}: ${item.credentialId}` : null].filter(Boolean).join(" · "),
        })),
      },
      {
        id: "skills",
        title: copy.sections.skills,
        facts: skillCategories
          .filter(({ id }) => id !== "learning" && id !== "fundamentals")
          .map(({ name, items }) => ({ label: name, value: items.map((item) => item.level ? `${item.name} (${item.level})` : item.name).join(", ") })),
      },
    ],
  };
}
