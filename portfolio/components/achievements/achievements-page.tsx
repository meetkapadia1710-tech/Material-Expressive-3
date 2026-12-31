import type { ReactNode } from "react";
import { FormOutlines } from "@/components/motion/material-form";
import { WordFlow, type TileColor } from "@/components/ui/color-tile";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionNav, type PageSection } from "@/components/ui/section-nav";
import { achievementsPageCopy as copy } from "@/content/achievements";
import { achievementsData, getAchievementsContent, type AchievementsData } from "@/lib/achievements";
import { certificatesOf } from "@/lib/certificate-looks";
import { CODING_FORMS } from "@/lib/coding-looks";
import type { CodingStatsBundle } from "@/lib/coding-stats";
import { AchievementSection } from "./achievement-section";
import { AchievementTiles, type TileLook } from "./achievement-tiles";
import styles from "./achievements-page.module.css";
import { Certificates } from "./certificates";
import { CodingProfilesSection } from "./coding-profiles-section";
import platforms from "./platform-themes.module.css";

const STAGE_FORM = "sunny";
const EXPERIENCE: readonly TileLook[] = [["tertiary", "cookie7"]];
const HACKATHONS: readonly TileLook[] = [["primary", "clover8"], ["primary-soft", "gem"]];
/** The colors of the certificates where they are tiles. */
const CERTIFICATES: readonly TileColor[] = ["primary", "tertiary-soft", "secondary", "tertiary"];

export function AchievementsPage({ data = achievementsData, codingStats, children }: {
  data?: AchievementsData;
  codingStats?: CodingStatsBundle | null;
  /** The GitHub section. */
  children?: ReactNode;
}) {
  const content = getAchievementsContent(data, codingStats);
  const certificates = certificatesOf(content.certifications);
  const certificateTiles = certificates.map(({ form, tone }): TileLook => [CERTIFICATES[tone], form]);
  // Each form has one outline on the page, and it opens with one of them.
  const forms = new Set([...EXPERIENCE, ...HACKATHONS, ...certificateTiles].map(([, form]) => form));
  if (content.profiles.length) CODING_FORMS.forEach((form) => forms.add(form));
  forms.delete(STAGE_FORM);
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
      <FormOutlines names={forms} />
      {sections.length > 1 ? <SectionNav className={styles.nav} sections={sections} label={copy.navigation.label} /> : null}

      {hasCoding ? (
        <AchievementSection id="achievement-coding" title={copy.codingTitle} first>
          <CodingProfilesSection codingProfiles={data.codingProfiles} links={data.links} initialCodingStats={codingStats}>
            {content.topics.length ? (
              <div>
                <h3 id="achievement-topics-heading">{copy.topicsTitle}</h3>
                <WordFlow aria-labelledby="achievement-topics-heading" words={content.topics} />
              </div>
            ) : null}
          </CodingProfilesSection>
        </AchievementSection>
      ) : null}
      {content.experience.length ? <AchievementSection id="achievement-experience" title={copy.experienceTitle}><AchievementTiles entries={content.experience} icon="briefcase" looks={EXPERIENCE} /></AchievementSection> : null}
      {content.hackathons.length ? <AchievementSection id="achievement-hackathons" title={copy.hackathonsTitle}><AchievementTiles entries={content.hackathons} icon="rocket" looks={HACKATHONS} /></AchievementSection> : null}
      {certificates.length ? (
        <AchievementSection id="achievement-certifications" title={copy.certificationsTitle} text={copy.certificationsHint}>
          <Certificates certificates={certificates} />
          {/* A badge opens with a script. Without one, everything is there at once. */}
          <noscript><AchievementTiles entries={certificates} icon="school" looks={certificateTiles} /></noscript>
        </AchievementSection>
      ) : null}
      {hasContent ? null : <EmptyState icon="spark" title={copy.empty.title} text={copy.empty.description} />}
      {children}
    </article>
  );
}
