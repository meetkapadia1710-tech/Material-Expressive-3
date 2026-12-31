import { FormOutlines } from "@/components/motion/material-form";
import { PageHeader } from "@/components/ui/page-header";
import { skillCategories, skillsPageCopy as copy } from "@/content/skills";
import type { SkillCategory } from "@/content/types";
import type { LeetCodeStats } from "@/lib/leetcode";
import { skillLooks } from "@/lib/skill-looks";
import { CodeSamples } from "./code-samples";
import { LearningRoadmap, roadmapForms } from "./learning-roadmap";
import { SkillsExplorer } from "./skills-explorer";

const STAGE_FORM = "diamond";

export function SkillsPage({ categories = skillCategories, leetCodeStats = null }: {
  categories?: readonly SkillCategory[];
  leetCodeStats?: LeetCodeStats | null;
}) {
  const looks = skillLooks(categories);
  const forms = [...[...Object.values(looks.groups), ...Object.values(looks.skills)].map(({ form }) => form), ...roadmapForms];
  return (
    <article className="page-width">
      <PageHeader title={copy.title} text={copy.description} page="skills" icon="code" form={STAGE_FORM} change="clover4" />
      {/* The page already has the outline of its own form. */}
      <FormOutlines names={forms.filter((form) => form !== STAGE_FORM)} />
      <SkillsExplorer categories={categories} looks={looks} leetCodeStats={leetCodeStats} />
      {categories === skillCategories ? <><LearningRoadmap /><CodeSamples /></> : null}
    </article>
  );
}
