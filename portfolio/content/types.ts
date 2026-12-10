export type Verification = "provided" | "unverified" | "confirmed by owner";
export type Visibility = "public" | "review";
export type ProjectStatus = "shipped" | "in-progress" | "prototype" | "concept";
export type LinkId = "email" | "github" | "linkedin" | "leetcode" | "codechef" | "codolio" | "geeksforgeeks" | "resume";

export interface ContentLink {
  id: LinkId;
  label: string;
  value: string | null;
  href: string | null;
  verification: Verification;
}

export interface ProjectMedia {
  src: string;
  alt: string;
  kind: "image" | "video";
  width?: number | null;
  height?: number | null;
  viewport?: "desktop" | "mobile";
  label?: string | null;
  caption?: string | null;
  sourceUrl?: string | null;
  capturedAt?: string | null;
  blurDataURL?: string | null;
  sizeBytes?: number | null;
}

export interface ProjectLiveLink {
  label: string;
  url: string;
}

export interface Project {
  slug: string;
  accentSeed?: string | null;
  name: string;
  tagline: string | null;
  category: string | null;
  status: ProjectStatus | null;
  statusDetail: string | null;
  problem: string | null;
  role: string | null;
  stack: readonly string[] | null;
  features: readonly string[] | null;
  currentlyBuilding?: boolean;
  clientProject?: boolean;
  benchmark?: {
    methodology: string;
    findings: readonly { workload: string; result: string }[];
    limitations: string;
  };
  repoUrl: string | null;
  liveUrl: string | null;
  liveLinks?: readonly ProjectLiveLink[] | null;
  media: readonly ProjectMedia[] | null;
  challenges: string | null;
  lessons: string | null;
  featured: boolean;
  order: number;
  verification: Verification;
  visibility: Visibility;
  reviewNote: string | null;
}

export interface SkillGroup {
  id: string;
  name: string;
  items: readonly string[];
  note: string | null;
  overview: string;
}

export type SkillPractice = "hands-on" | "learning" | "study";

export interface SkillItem {
  name: string;
  practice: SkillPractice;
  level?: string | null;
}

export interface RoadmapTopic {
  id: string;
  title: string;
  area: string;
  focus: string;
  milestone: string;
  stepIndex: 1 | 2 | 3 | 4;
  details: readonly string[];
}

export interface CraftsmanshipSnippet {
  id: string;
  title: string;
  language: string;
  filename: string;
  tagline: string;
  architectureNote: string;
  code: string;
}

export interface AboutPrinciple {
  id: string;
  title: string;
  description: string;
  dynamicSummaryMode?: "leetcode-dsa";
  icon: "code" | "layers" | "spark" | "monitor";
  tone: "primary" | "secondary" | "tertiary" | "accent";
}

export interface SkillCategory extends Omit<SkillGroup, "items"> {
  items: readonly SkillItem[];
}

export interface Achievement {
  id: string;
  title: string;
  organization: string | null;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  dateLabel: string | null;
  url: string | null;
  verification: Verification;
  visibility: Visibility;
  reviewNote: string | null;
  documents: readonly { label: string; url: string | null }[] | null;
  timeConstraint?: string | null;
  technologies?: readonly string[] | null;
  credentialId?: string | null;
  skills?: readonly string[] | null;
}

export interface PageCopy {
  eyebrow: string;
  title: string;
  description: string | null;
}

export interface AvailabilitySchedule {
  startHour: number;
  endHour: number;
  activeStatus: string;
  restingStatus: string;
}

export interface AvailabilityConfig {
  open: boolean;
  statusLabel: string;
  accessibleStatusLabel: string;
  period: string;
  periodAccessibleLabel: string;
  timeZone: string;
  timeZoneAbbr: string;
  timeZoneOffset: string;
  regionLabel: string;
  schedule: AvailabilitySchedule;
  responseCommitment: string;
}
