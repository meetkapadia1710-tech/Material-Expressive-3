import { AchievementsPage } from "@/components/achievements/achievements-page";
import { GitHubSection } from "@/components/achievements/github-section";
import { achievementsPageCopy } from "@/content/achievements";
import { buildAchievementsJsonLd, getCodingStats } from "@/lib/coding-stats";

export const revalidate = 3600;

export const metadata = {
  alternates: { canonical: "/achievements" },
  title: achievementsPageCopy.title,
  description: achievementsPageCopy.description,
};

export default async function Page() {
  const codingStats = await getCodingStats();
  const jsonLd = buildAchievementsJsonLd(codingStats);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AchievementsPage codingStats={codingStats}>
        <GitHubSection codingStats={codingStats} />
      </AchievementsPage>
    </>
  );
}
