import type { ReactNode } from "react";
import { FormOutlines } from "@/components/motion/material-form";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionNav, type PageSection } from "@/components/ui/section-nav";
import { achievementsPageCopy as copy } from "@/content/achievements";
import { achievementsData, getAchievementsContent, type AchievementsData } from "@/lib/achievements";
import { certificatesOf } from "@/lib/certificate-looks";
import type { CodingStatsBundle } from "@/lib/coding-stats";
import { AchievementCards, AchievementSection } from "./achievement-card";
import styles from "./achievements-page.module.css";
import { Certificates } from "./certificates";
import { CodingProfilesSection } from "./coding-profiles-section";
import platforms from "./platform-themes.module.css";

const STAGE_FORM = "sunny";

export function AchievementsPage({ data = achievementsData, codingStats, children }: {
  data?: AchievementsData;
  codingStats?: CodingStatsBundle | null;
  /** The GitHub section. */
  children?: ReactNode;
}) {
  const content = getAchievementsContent(data, codingStats);
  const certificates = certificatesOf(content.certifications);
  const hasCoding = content.profiles.length > 0 || content.topics.length > 0;
  const hasContent = hasCoding || content.experience.length > 0 || content.hackathons.length > 0 || content.certifications.length > 0;
  const sections: PageSection[] = [
    ...(hasCoding ? [{ id: "achievement-coding", title: copy.navigation.coding, icon: "code" } as const] : []),
    ...(content.experience.length ? [{ id: "achievement-experience", title: copy.experienceTitle, icon: "briefcase" } as const] : []),
    ...(content.hackathons.length ? [{ id: "achievement-hackathons", title: copy.hackathonsTitle, icon: "rocket" } as const] : []),
    ...(content.certifications.length ? [{ id: "achievement-certifications", title: copy.certificationsTitle, icon: "school" } as const] : []),
    ...(children ? [{ id: "achievement-github", title: copy.navigation.github, icon: "github" } as const] : []),
  ];

  return (
    <article className={`page-width ${platforms.page}`}>
      <PageHeader title={copy.title} text={copy.description} page="achievements" icon="trophy" form={STAGE_FORM} change="cookie7" />
      {sections.length > 1 ? <SectionNav className={styles.nav} sections={sections} label={copy.navigation.label} /> : null}

      {hasCoding ? (
        <AchievementSection id="achievement-coding" title={copy.codingTitle} first>
          <CodingProfilesSection codingProfiles={data.codingProfiles} links={data.links} initialCodingStats={codingStats}>
            {content.topics.length ? (
              <div className={styles.panel}>
                <h3>{copy.topicsTitle}</h3>
                <ul className={styles.tags}>{content.topics.map((topic) => <li key={topic} className="m3-tag m3-tag--inset">{topic}</li>)}</ul>
              </div>
            ) : null}
          </CodingProfilesSection>
        </AchievementSection>
      ) : null}
      {content.experience.length ? <AchievementSection id="achievement-experience" title={copy.experienceTitle}><AchievementCards entries={content.experience} icon="briefcase" shape="roundedSquare" /></AchievementSection> : null}
      {content.hackathons.length ? <AchievementSection id="achievement-hackathons" title={copy.hackathonsTitle}><AchievementCards entries={content.hackathons} icon="rocket" shape="diamond" /></AchievementSection> : null}
      {certificates.length ? (
        <AchievementSection id="achievement-certifications" title={copy.certificationsTitle} text={copy.certificationsHint}>
          {/* The page opens with one of these forms. */}
          <FormOutlines names={certificates.map(({ form }) => form).filter((form) => form !== STAGE_FORM)} />
          <Certificates certificates={certificates} />
        </AchievementSection>
      ) : null}
      {hasContent ? null : <EmptyState icon="spark" title={copy.empty.title} text={copy.empty.description} />}
      {children}
    </article>
  );
}
