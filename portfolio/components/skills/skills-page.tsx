import { PageHeader } from "@/components/ui/page-header";
import { skillCategories, skillsPageCopy as copy } from "@/content/skills";
import type { SkillCategory } from "@/content/types";
import type { LeetCodeStats } from "@/lib/leetcode";
import { CodeSamples } from "./code-samples";
import { LearningRoadmap } from "./learning-roadmap";
import { SkillsExplorer } from "./skills-explorer";

export function SkillsPage({ categories = skillCategories, leetCodeStats = null }: {
  categories?: readonly SkillCategory[];
  leetCodeStats?: LeetCodeStats | null;
}) {
  return (
    <article className="page-width">
      <PageHeader title={copy.title} text={copy.description} page="skills" icon="code" form="diamond" change="clover4" />
      <SkillsExplorer categories={categories} leetCodeStats={leetCodeStats} />
      {categories === skillCategories ? <><LearningRoadmap /><CodeSamples /></> : null}
    </article>
  );
}
