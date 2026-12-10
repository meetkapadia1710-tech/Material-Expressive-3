"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { aboutCopy, profile } from "@/content/profile";
import { links } from "@/content/links";
import { experience, certifications } from "@/content/achievements";
import { buildResumeCodingLines } from "@/lib/coding-stats-core";
import type { CodingStatsBundle } from "@/lib/coding-stats";
import { getFeaturedProjects } from "@/content/projects";
import { skillCategories } from "@/content/skills";
import { Icon } from "@/components/icon";
import { useToast } from "@/components/interface-controls";
import { copyToClipboard } from "@/lib/clipboard";
import { playTactileSound, triggerHaptic } from "@/lib/sound-engine";
import styles from "./resume-page.module.css";

export function ResumePage({ codingStats = null }: { codingStats?: CodingStatsBundle | null } = {}) {
  const notify = useToast();
  const [copyStatus, setCopyStatus] = useState<"idle" | "pending" | "copied" | "failed">("idle");
  const copied = copyStatus === "copied";
  const lc = codingStats?.leetcode ?? null;
  const cc = codingStats?.codechef ?? null;
  const gfg = codingStats?.geeksforgeeks ?? null;

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopyStatus("idle"), 2500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const flagshipProjects = getFeaturedProjects();
  const resumeSkillCategories = skillCategories.filter(
    (cat) => cat.id !== "learning" && cat.id !== "fundamentals",
  );
  const cgpaText = profile.education.cgpa !== null
    ? `${profile.education.cgpa}${profile.education.cgpaScale !== null ? ` / ${profile.education.cgpaScale}` : ""}`
    : null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = async () => {
    if (copyStatus === "pending" || copied) return;
    setCopyStatus("pending");
    playTactileSound("click");
    const { headerLine: lcLine, sectionText: cpLines } = buildResumeCodingLines(codingStats);

    const educationLines = [
      `${profile.education.institution}`,
      `${profile.education.degree} in ${profile.education.field} (${profile.education.startYear} – ${profile.education.endYear})`,
      ...(cgpaText ? [`CGPA: ${cgpaText}`] : []),
      "",
      ...aboutCopy.schools.map((school) => `${school.institution} — ${school.classLevel}: ${school.score} (${school.yearLabel})`),
    ].join("\n");

    const experienceLines = experience.map((item) => {
      const header = `${item.organization ?? ""} — ${item.title}${item.dateLabel ? ` (${item.dateLabel})` : ""}`.replace(/^ — /, "");
      return item.description ? `${header}\n• ${item.description}` : header;
    }).join("\n\n");

    const projectLines = flagshipProjects.slice(0, 4).map((proj) => {
      const stack = proj.stack?.length ? ` (${proj.stack.slice(0, 8).join(", ")})` : "";
      const bullets: string[] = [];
      if (proj.tagline) bullets.push(`• ${proj.tagline}`);
      for (const feat of proj.features?.slice(0, 2) ?? []) bullets.push(`• ${feat}`);
      const liveUrls = proj.liveLinks?.map((l) => `${l.label}: ${l.url}`).join(" | ") ?? proj.liveUrl;
      if (liveUrls) bullets.push(`• Live: ${liveUrls}`);
      if (proj.repoUrl) bullets.push(`• Repository: ${proj.repoUrl}`);
      return `${proj.name}${stack}\n${bullets.join("\n")}`;
    }).join("\n\n");

    const certificationLines = certifications.map((cert) => {
      const idNote = cert.credentialId ? ` (Credential: ${cert.credentialId})` : "";
      const dateNote = cert.dateLabel ? `, ${cert.dateLabel}` : "";
      return `• ${cert.organization ?? ""} — ${cert.title}${dateNote}${idNote}`.replace(/^•  — /, "• ");
    }).join("\n");

    const skillLines = resumeSkillCategories.map((cat) =>
      `• ${cat.name}: ${cat.items.map((item) => item.level ? `${item.name} (${item.level})` : item.name).join(", ")}`
    ).join("\n");

    const textResume = `${profile.name.toUpperCase()}
${profile.location.label}${links.email.value ? ` | ${links.email.value}` : ""}
${[
  links.github.href ? `GitHub: ${links.github.href}` : null,
  links.linkedin.href ? `LinkedIn: ${links.linkedin.href}` : null,
].filter(Boolean).join(" | ")}
${lcLine}

EDUCATION
${educationLines}

EXPERIENCE
${experienceLines}

FEATURED PROJECTS
${projectLines}

PROBLEM SOLVING & COMPETITIVE PROGRAMMING
${cpLines}

CERTIFICATIONS
${certificationLines}

SKILLS
${skillLines}`;

    const success = await copyToClipboard(textResume);
    setCopyStatus(success ? "copied" : "failed");
    if (success) {
      triggerHaptic("copy");
      notify("Plain text resume copied to clipboard!");
    }
  };

  return (
    <div className={`page-width ${styles.resumeContainer}`}>
      {/* Action Toolbar */}
      <div className={styles.actionToolbar}>
        <div className={styles.actionGroup}>
          <Link href="/" className={styles.actionButton}>
            <span style={{ transform: "rotate(180deg)", display: "inline-flex" }}>
              <Icon name="arrow-right" />
            </span>
            <span>Portfolio</span>
          </Link>
          <button
            type="button"
            onClick={handleCopyText}
            className={`${styles.actionButton} ${copied ? styles.actionButtonCopied : ""}`}
            aria-label={copied ? "Copied to Clipboard!" : "Copy ATS Text from resume"}
            aria-disabled={copyStatus === "pending"}
          >
            <Icon name={copied ? "check" : "copy"} />
            <span>{copied ? "Copied to Clipboard!" : "Copy ATS Text"}</span>
          </button>
        </div>
        <div className={styles.actionGroup}>
          <button type="button" onClick={handlePrint} className={`${styles.actionButton} ${styles.actionButtonPrimary}`}>
            <Icon name="file" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>
      {copyStatus === "failed" ? (
        <p className={styles.copyError} role="alert">Could not copy the résumé. Try again or use Print / Save PDF.</p>
      ) : null}

      {/* Printable Sheet */}
      <article className={styles.sheet}>
        <header className={styles.resumeHeader}>
          <div className={styles.headerTop}>
            <h1 className={styles.name}>{profile.name}</h1>
            <span className={styles.headline}>{profile.headline}</span>
          </div>
          <div className={styles.contactBar}>
            <span className={styles.contactItem}>
              <Icon name="spark" />
              <span>{profile.location.label}</span>
            </span>
            {links.email.value && links.email.href ? (
              <a href={links.email.href} className={styles.contactItem}>
                <Icon name="mail" />
                <span>{links.email.value}</span>
              </a>
            ) : null}
            {links.github.href ? (
              <a href={links.github.href} target="_blank" rel="noopener noreferrer" className={styles.contactItem}>
                <Icon name="github" />
                <span>{links.github.href.replace(/^https?:\/\/(www\.)?/, "")}</span>
              </a>
            ) : null}
            {links.linkedin.href ? (
              <a href={links.linkedin.href} target="_blank" rel="noopener noreferrer" className={styles.contactItem}>
                <Icon name="linkedin" />
                <span>{links.linkedin.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/+$/, "")}</span>
              </a>
            ) : null}
          </div>
        </header>

        {/* Education */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Education</h2>
          <div className={styles.entry}>
            <div className={styles.entryHeader}>
              <span className={styles.entryTitle}>{profile.education.institution}</span>
              <span className={styles.entryDate}>{profile.education.startYear} – {profile.education.endYear}</span>
            </div>
            <div className={styles.entrySubtitle}>
              {profile.education.degree} in {profile.education.field}
              {cgpaText ? <> · <strong>CGPA: {cgpaText}</strong></> : null}
            </div>
          </div>
          {aboutCopy.schools.map((school) => (
            <div key={school.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <span className={styles.entryTitle}>{school.institution}</span>
                <span className={styles.entryDate}>{school.yearLabel}</span>
              </div>
              <div className={styles.entrySubtitle}>
                {school.qualification} ({school.classLevel}): <strong>{school.score}</strong>
              </div>
            </div>
          ))}
        </section>

        {/* Experience */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Work Experience</h2>
          {experience.map((item) => (
            <div key={item.id} className={styles.entry}>
              <div className={styles.entryHeader}>
                <span className={styles.entryTitle}>{item.title}</span>
                {item.dateLabel ? <span className={styles.entryDate}>{item.dateLabel}</span> : null}
              </div>
              {item.organization ? <div className={styles.entrySubtitle}>{item.organization}</div> : null}
              {item.description ? <p className={styles.entryDesc}>{item.description}</p> : null}
            </div>
          ))}
        </section>

        {/* Featured Projects */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Featured Projects</h2>
          {flagshipProjects.slice(0, 4).map((proj) => (
            <div key={proj.slug} className={styles.entry}>
              <div className={styles.entryHeader}>
                <span className={styles.entryTitle}>{proj.name}</span>
                <span className={styles.entryDate}>{proj.category}</span>
              </div>
              <p className={styles.entryDesc}>{proj.tagline}</p>
              {proj.features?.length ? (
                <ul className={styles.entryList}>
                  {proj.features.map((feat, idx) => (
                    <li key={idx}>{feat}</li>
                  ))}
                </ul>
              ) : null}
              {proj.stack?.length ? (
                <div className={styles.tagsRow}>
                  {proj.stack.slice(0, 8).map((tool) => (
                    <span key={tool} className={styles.tag}>{tool}</span>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </section>

        {/* Problem Solving & Competitive Programming */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Problem Solving & Competitive Programming</h2>
          <div className={styles.metricsGrid}>
            {lc ? (
              <div className={styles.metricCard}>
                <span className={styles.metricValue}>{lc.totalDisplay}</span>
                <span className={styles.metricLabel}>
                  LeetCode Solved ({lc.easy.count} Easy, {lc.medium.count} Medium, {lc.hard.count} Hard)
                </span>
              </div>
            ) : null}
            {cc ? (
              <div className={styles.metricCard}>
                <span className={styles.metricValue}>{cc.rating}</span>
                <span className={styles.metricLabel}>
                  CodeChef Rating ({cc.handle} · Manual, {cc.checkedAt})
                </span>
              </div>
            ) : null}
            {gfg ? (
              <div className={styles.metricCard}>
                <span className={styles.metricValue}>
                  {gfg.problemsSolved} / {gfg.score}
                </span>
                <span className={styles.metricLabel}>
                  GeeksforGeeks Solved / Score ({gfg.username})
                </span>
              </div>
            ) : null}
            {!lc && !cc && !gfg ? (
              <div className={styles.metricCard}>
                <span className={styles.metricValue}>—</span>
                <span className={styles.metricLabel}>Coding platform metrics temporarily unavailable</span>
              </div>
            ) : null}
          </div>
        </section>

        {/* Certifications */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Professional Certifications</h2>
          <ul className={styles.entryList}>
            {certifications.map((cert) => (
              <li key={cert.id}>
                <strong>{cert.title}</strong> — {cert.organization} ({cert.dateLabel})
                {cert.credentialId ? <span> · Credential ID: {cert.credentialId}</span> : null}
              </li>
            ))}
          </ul>
        </section>

        {/* Technical Skills */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Technical Skills</h2>
          <div className={styles.skillsTable}>
            {resumeSkillCategories.map((cat) => (
              <div key={cat.id} className={styles.skillRow}>
                <span className={styles.skillCategory}>{cat.name}:</span>
                <span className={styles.skillValues}>
                  {cat.items.map((i) => i.level ? `${i.name} (${i.level})` : i.name).join(", ")}
                </span>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
