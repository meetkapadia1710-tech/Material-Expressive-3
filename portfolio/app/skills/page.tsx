import { SkillsPage } from "@/components/skills/skills-page";
import { skillsPageCopy } from "@/content/skills";
import { getCodingStats } from "@/lib/coding-stats";

export const revalidate = 3600;

export const metadata = {
  alternates: { canonical: "/skills" },
  title: skillsPageCopy.title,
  description: skillsPageCopy.description,
};

export default async function Page() {
  const codingStats = await getCodingStats();
  return <SkillsPage leetCodeStats={codingStats.leetcode} />;
}
