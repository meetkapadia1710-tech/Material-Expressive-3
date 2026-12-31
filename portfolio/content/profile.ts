import type { IconName } from "@/components/icon";
import type { ShapeName } from "@/lib/shapes/rounded-polygons";
import type { AvailabilityConfig, PageCopy } from "./types";

export const profile = {
  name: "Meet Kapadia",
  displayName: "Meet",
  initials: "MK",
  location: { region: "Gujarat", country: "India", label: "Gujarat, India" },
  headline: "Building thoughtful software, from interfaces to intelligent systems.",
  description: "I'm a Computer Science undergraduate at IIIT Vadodara interested in full-stack development, backend engineering, databases, and applied AI/ML. I enjoy turning ideas into functional products, exploring system design, and solving challenging programming problems.",
  education: {
    degree: "B.Tech",
    field: "Computer Science and Engineering",
    institution: "IIIT Vadodara",
    startYear: 2024,
    endYear: 2028,
    cgpa: 8.5 as number | null,
    cgpaScale: null as number | null,
  },
  heroLabels: ["Computer Science @ IIIT Vadodara", "Full-Stack Development", "Backend & Databases", "AI/ML Exploration"],
  internshipTarget: "Targeting SDE and full-stack engineering internships.",
  availability: {
    open: true,
    statusLabel: "Open to SDE & Full-Stack Internships",
    accessibleStatusLabel: "Open to SDE and full-stack internships, 2026 to 2027",
    period: "2026–2027",
    periodAccessibleLabel: "2026 to 2027",
    timeZone: "Asia/Kolkata",
    timeZoneAbbr: "IST",
    timeZoneOffset: "UTC+5:30",
    regionLabel: "Local time in India",
    schedule: {
      startHour: 9,
      endHour: 22,
      activeStatus: "Usually available 9am–10pm IST",
      restingStatus: "Resting hours (Replies morning IST)",
    },
    responseCommitment: "Typical response time: within 24 hours",
  } satisfies AvailabilityConfig,
  campus: ["9bit Technical Community", "Dot Design Club", "Obscura Photography Club"],
  portrait: null as { src: string; alt: string } | null,
  phone: null as string | null,
  personalWebsiteUrl: null as string | null,
};

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/skills", label: "Skills" },
  { href: "/achievements", label: "Achievements" },
  { href: "/contact", label: "Contact" },
] as const;

export const siteCopy = {
  metadata: { title: "Meet Kapadia — Portfolio", description: profile.headline },
  skipLink: "Skip to content",
  navigationLabel: "Main navigation",
  homeLinkLabel: "Home",
  footerLabel: "Find me elsewhere",
  footerNote: "Thoughtful software. Always learning.",
  end: { eyebrow: "Let's connect", title: "Something thoughtful starts with a conversation.", action: "Say hello" },
  backToProjects: "All projects",
  placeholder: { label: "A little more, soon.", description: "This page is taking shape. For now, explore the work on the home page.", linkLabel: "Back to home" },
  // `public/offline.html` uses the same three action labels.
  notFound: {
    mark: "404",
    title: "Page not found",
    description: "The address may be wrong, or the page may have moved.",
    home: "Home",
    projects: "Projects",
    retry: "Try again",
  },
  projectDetail: { eyebrow: "Project", placeholder: "The project story is taking shape. More details will be added here.", repoLabel: "View repository", liveLabel: "Visit website" },
};

export const homeCopy = {
  eyebrow: "Hello, I'm",
  introduction: "A curious mind. A builder at heart.",
  workCta: { label: "Explore My Work", href: "#selected-projects" },
  contactCta: { label: "Get in Touch", href: "/contact" },
  githubCta: { label: "View GitHub" },
  linkedinCta: { label: "LinkedIn" },
  resumeCta: { label: "View Resume", href: "/resume" },
  buildingStatus: { tag: "Currently building" } as { tag: string; project?: string | null; href?: string | null; desc?: string | null } | null,
  illustration: { center: "Make it", emphasis: "thoughtful.", stopLabel: "Pause the moving shape", moveLabel: "Let the shape move", caption: "Ideas → interfaces → systems", topLabel: "Curiosity, in progress", bottomLabel: "Learning by building" },
  /* The widget shows the picture of one project: a photo says more there than a screen. */
  projects: { widgetPhoto: "playhub", eyebrow: "Ideas into things", title: "Selected projects.", description: "A few things I've been building across the web, backend systems, and applied AI.", listLabel: "Selected projects", previousLabel: "Previous project", nextLabel: "Next project", position: (name: string, at: number, of: number) => `${name}, ${at} of ${of}`, allLabel: "All projects" },
  skills: { eyebrow: "The toolkit", title: "Different tools. Same curiosity.", description: "The languages, systems, and ideas I work with — and the ones I'm exploring next.", linkLabel: "Explore my skills", stopLabel: "Pause the moving tools", moveLabel: "Let the tools move" },
};

export const pageCopy = {
  projects: { eyebrow: "The work", title: "Projects.", description: "Projects, experiments, and the thinking behind them." },
  about: { eyebrow: "A little context", title: "About Meet.", description: null },
  skills: { eyebrow: "The toolkit", title: "Skills.", description: null },
  achievements: { eyebrow: "Along the way", title: "Achievements.", description: null },
  contact: { eyebrow: "Let's connect", title: "Get in touch.", description: null },
} satisfies Record<string, PageCopy>;

export interface TimelineMilestone {
  id: string;
  category: string;
  dateLabel: string;
  title: string;
  organization: string;
  description: string;
  chips: readonly string[];
  status: string | null;
  current: boolean;
  shape: ShapeName;
  icon: IconName;
  documents?: readonly { label: string; url: string | null }[];
}

export const aboutMilestones: readonly TimelineMilestone[] = [
  {
    id: "bhumi-internship",
    category: "Corporate Internship",
    dateLabel: "19 May – 25 July 2026",
    title: "Web Development Intern",
    organization: "Bhumi Developers / BD Buildcon LLP",
    description: "Built two production corporate sites in Bharuch.",
    chips: ["Full-Stack", "Web Development", "Production Deployment"],
    status: null,
    current: false,
    shape: "roundedSquare",
    icon: "briefcase",
    documents: [
      { label: "Certificate of internship", url: null },
      { label: "Letter of recommendation", url: null },
    ],
  },
  {
    id: "supermemory-hackathon",
    category: "Supermemory Hackathon",
    dateLabel: "July 2026",
    title: "Built Hindsight · 100% Local AI Memory",
    organization: "Supermemory / Local Windows AI Track",
    description: "Architected 100% local Windows AI memory with Win32 screen capture, on-device OCR, and local vector embeddings. Zero cloud dependency.",
    chips: ["Local-First", "Ollama", "Win32", "SQLite"],
    status: null,
    current: false,
    shape: "diamond",
    icon: "brain",
    documents: [],
  },
  {
    id: "meetos",
    category: "Personal Project",
    dateLabel: "2026",
    title: "Built MeetOS",
    organization: "Interactive portfolio",
    description: "Built a browser desktop with a Dock, window management, and Spaces for exploring my projects, skills, and résumé.",
    chips: ["Next.js", "TypeScript", "Zustand", "Framer Motion"],
    status: null,
    current: false,
    shape: "circle",
    icon: "monitor",
  },
  {
    id: "systems-architecture",
    category: "Systems Architecture",
    dateLabel: "Late 2026",
    title: "RepoGrade & M3 Expressive Architecture",
    organization: "System Architecture & Open-Source Engineering",
    description: "Architectural deep-dive into AST code scoring engines, dynamic HCT palette algorithms, and fluid physics interactions with spring kinematics.",
    chips: ["AST Engines", "M3 Color Science", "Physics Springs", "Turborepo"],
    status: null,
    current: true,
    shape: "cookie",
    icon: "code",
    documents: [],
  },
];

export interface CampusCommunity {
  id: string;
  name: string;
  category: string;
  period: string;
  description: string;
  icon: "code" | "palette" | "camera";
  shape: ShapeName;
}

export const aboutCampusCommunities: readonly CampusCommunity[] = [
  {
    id: "9bit",
    name: "9bit Technical Community",
    category: "Technical",
    period: "Oct 2024 – Present",
    description: "Coding competitions, open-source workshops, peer learning, and hackathon teams.",
    icon: "code",
    shape: "roundedSquare",
  },
  {
    id: "dot",
    name: "Dot Design Club",
    category: "Design",
    period: "Aug 2025 – Present",
    description: "UI/UX design sprints, design systems, Material Expressive aesthetics, and creative branding.",
    icon: "palette",
    shape: "cookie",
  },
  {
    id: "obscura",
    name: "Obscura Photography Club",
    category: "Photography",
    period: "Aug 2025 – Present",
    description: "Visual composition, framing, attention to detail, event coverage, and light/perspective study.",
    icon: "camera",
    shape: "clover",
  },
];

export interface AboutLearningItem {
  id: string;
  name: string;
  status: "Core Focus" | null;
  supportingText: string;
  icon: "brain" | "spark" | "graph" | "link" | "terminal";
}

export const aboutLearningItems: readonly AboutLearningItem[] = [
  {
    id: "machine-learning",
    name: "Machine Learning",
    status: "Core Focus",
    supportingText: "Foundational theory & statistical models",
    icon: "brain",
  },
  {
    id: "generative-ai",
    name: "Generative AI",
    status: null,
    supportingText: "LLM integration, prompting & embeddings",
    icon: "spark",
  },
  {
    id: "langgraph",
    name: "LangGraph",
    status: null,
    supportingText: "Cyclic stateful agentic graph workflows",
    icon: "graph",
  },
  {
    id: "langchain",
    name: "LangChain",
    status: null,
    supportingText: "Tool composition & document retrieval",
    icon: "link",
  },
  {
    id: "concurrency-go",
    name: "Concurrency / systems in Go",
    status: null,
    supportingText: "Goroutines, channels & low-latency execution",
    icon: "terminal",
  },
];

export interface AboutExploreItem {
  id: string;
  name: string;
  supportingText: string;
  icon: "layers" | "terminal" | "database" | "code" | "cpu";
}

export const aboutExploreItems: readonly AboutExploreItem[] = [
  {
    id: "full-stack",
    name: "Full-stack development",
    supportingText: "End-to-end type-safe product architecture",
    icon: "layers",
  },
  {
    id: "backend-systems",
    name: "Backend systems",
    supportingText: "Distributed APIs & resilient services",
    icon: "terminal",
  },
  {
    id: "database-engineering",
    name: "Database engineering",
    supportingText: "Relational indexing, 3NF schema design & migrations",
    icon: "database",
  },
  {
    id: "dsa",
    name: "Data structures and algorithms",
    supportingText: "Optimal complexity & asymptotic problem solving",
    icon: "code",
  },
  {
    id: "applied-ai",
    name: "Applied artificial intelligence",
    supportingText: "On-device intelligence & real-world utility",
    icon: "cpu",
  },
];

export interface SchoolEducation {
  id: string;
  institution: string;
  qualification: string;
  classLevel: string;
  year: number;
  yearLabel: string;
  score: string;
  screenReaderText: string;
}

export const aboutSchoolEducation: readonly SchoolEducation[] = [
  {
    id: "cosmos-castle",
    institution: "Cosmos Castle International School",
    qualification: "Higher Secondary Certificate (HSC)",
    classLevel: "Class XII",
    year: 2024,
    yearLabel: "2024",
    score: "89.8%",
    screenReaderText: "Class XII, 2024, 89.8 percent",
  },
  {
    id: "sanskar-vidhya-bhavan",
    institution: "Sanskar Vidhya Bhavan",
    qualification: "Secondary School Certificate (SSC)",
    classLevel: "Class X",
    year: 2022,
    yearLabel: "2022",
    score: "92.33%",
    screenReaderText: "Class X, 2022, 92.33 percent",
  },
];

// About-only copy. Keep the Home description above independent of this bio.
export const aboutCopy = {
  bioTitle: "Bio",
  principlesTitle: "How I build",
  bio: "I'm a Computer Science undergraduate at IIIT Vadodara with a strong interest in building practical software products. I enjoy working across the software development process, from creating responsive interfaces to implementing backend logic, designing data flows, and integrating external services. My interests include full-stack development, backend systems, database engineering, data structures and algorithms, and applied artificial intelligence. I believe the best way to learn software engineering is to build, test, debug, and continuously improve real projects.",
  principles: [
    {
      id: "grounded-reality",
      title: "Grounded in Reality",
      short: "Real",
      description: "No synthetic AI fluff; software built on real codebases, verified data, and rigorous edge-case testing.",
      icon: "code" as const,
    },
    {
      id: "local-first",
      title: "Local-First & Privacy",
      short: "Local",
      description: "Prioritizing on-device models (Ollama, Supermemory) and efficient SQLite/Postgres for private, zero-latency workflows.",
      icon: "layers" as const,
    },
    {
      id: "expressive-aesthetics",
      title: "M3 Expressive Aesthetics",
      short: "Expressive",
      description: "Interfaces that respond with fluid physical springs, purposeful shape morphing, and accessible WCAG AA contrast.",
      icon: "spark" as const,
    },
    {
      id: "deep-fundamentals",
      title: "Deep Fundamentals",
      short: "Deep",
      description: "Strong DSA and algorithmic fundamentals married to modern web frameworks, system design, and database engineering.",
      dynamicSummary: (total: string, easy: number, medium: number, hard: number) =>
        `Strong DSA base (${total} LeetCode solved: ${easy} Easy, ${medium} Medium, ${hard} Hard) married to modern web frameworks, system design, and database engineering.`,
      icon: "monitor" as const,
    },
  ],
  dailyEnvironmentLabel: "Daily environment",
  dailyEnvironment: ["Neovim / VS Code", "Windows Terminal", "Arch / WSL", "TypeScript", "Go", "Python", "Next.js", "Turborepo", "PostgreSQL", "Blender"],
  educationTitle: "Education",
  cgpaLabel: "CGPA",
  experienceTitle: "Experience and milestones",
  currentLabel: "Current",
  keywordsLabel: "Keywords",
  documentsLabel: "Documents",
  onRequest: "Available on request",
  campusTitle: "Campus communities",
  learningTitle: "What I'm learning",
  learningCaption: "In progress",
  learntTitle: "What I’ve already learnt",
  learntCaption: "Skills and foundations",
  // Supplied interests only; this is not a list of claimed experience or accomplishments.
  exploreNext: ["Full-stack development", "Backend systems", "Database engineering", "Data structures and algorithms", "Applied artificial intelligence"],
  milestones: aboutMilestones,
  campusCommunities: aboutCampusCommunities,
  learningItems: aboutLearningItems,
  exploreItems: aboutExploreItems,
  schools: aboutSchoolEducation,
};
