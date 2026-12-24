// cspell:words Neev Mendpara Dishant Marchant asyncio HTTPX Uvicorn bursty Inngest playhub Pickleball learnflex BCNF wanderstay robustvision agrisetu Agrisetu nexshell gobooking pywin32 SheetJS
import type { Project, ProjectCategory } from "./types";

/** In the order the filters show them. */
export const projectCategories: readonly ProjectCategory[] = ["Web & mobile apps", "Websites", "Developer tools", "AI", "Climate & energy"];

// null means unknown. An empty array would mean confirmed to have no entries.
const unknowns = { kind: null, status: null, statusDetail: null, problem: null, role: null, stack: null, features: null, repoUrl: null, liveUrl: null, liveLinks: null, media: null, challenges: null, lessons: null } as const;
const provided = { ...unknowns, verification: "provided", visibility: "public" } as const;
// Earlier work, listed without a page. Look it over before it gets one.
const review = { ...unknowns, verification: "unverified", visibility: "review", status: "prototype", featured: false } as const;

export const meetOSProject = {
  ...provided, slug: "meetos", accentSeed: "#5B64EC", name: "MeetOS", category: "Websites", kind: "Interactive portfolio",
  tagline: "A macOS Sequoia-inspired portfolio that turns projects, skills, and experience into apps on an interactive web desktop.",
  status: "shipped", statusDetail: "Live on Vercel.",
  problem: "Explore a developer’s work through a desktop interface while keeping the same content easy to reach on a phone.",
  role: "Designed and built as a personal portfolio project.",
  stack: ["Next.js 14", "React 18", "TypeScript", "Tailwind CSS", "Zustand", "Framer Motion"],
  features: [
    "A desktop shell with a Dock, app launcher, and window switching",
    "Draggable, resizable windows and multiple Spaces that preserve open app state",
    "Portfolio apps for projects, skills, résumé, GitHub, and contact",
    "A browser terminal with a fixed command set and a read-only virtual filesystem",
    "A mobile app grid with a scrollable Dock",
  ],
  media: [
    {
      kind: "image",
      src: "/projects/meetos/meetos-desktop.webp",
      alt: "MeetOS desktop with the About and Projects windows open above the Dock",
      viewport: "desktop",
      label: "MeetOS",
      sourceUrl: "https://meetdevos.vercel.app/",
      capturedAt: "2026-12-10T06:27:01.257Z",
      width: 1280,
      height: 800,
      sizeBytes: 53526,
      blurDataURL: "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADQAQCdASoQAAoAAwBSJZQAAt0JC25pAAD+9ql1cv5J31ygpnkiIjsPel8jZZrCYMjPNPGAx4mxbDQri8cmcogoIPnY9rgAAAA=",
    },
  ],
  challenges: "Switching Spaces had to preserve open windows and their state during animations. The workspace keeps app components mounted while the surrounding view transitions.",
  liveUrl: "https://meetdevos.vercel.app/", featured: true, order: 21,
} satisfies Project;

export const projects: readonly Project[] = [
  {
    ...provided, slug: "repograde", accentSeed: "#65D0EC", name: "RepoGrade", category: "Developer tools", kind: "Developer tooling",
    tagline: "Grades GitHub repository health and generates READMEs from the code it analyzes.",
    status: "shipped", statusDetail: "Live on Vercel.",
    stack: ["Next.js 15", "TypeScript", "Go", "PostgreSQL", "Drizzle", "Upstash Redis", "Auth.js", "Inngest", "Gemini API", "tree-sitter", "Turborepo", "Plasmo"],
    features: ["Letter grades across six repository health dimensions", "Documentation drift checks and code-grounded README generation", "Shareable report cards and embeddable badges", "GitHub Action for pull request scoring and a browser extension for inline grades"],
    media: [
      {
        kind: "image",
        src: "/projects/repograde/repograde-desktop.webp",
        alt: "RepoGrade desktop home view showing the repository grading hero, GitHub URL input, and six repository health dimensions",
        viewport: "desktop",
        label: "RepoGrade",
        sourceUrl: "https://repo-grade-web.vercel.app",
        capturedAt: "2026-12-10T06:24:55.480Z",
        width: 1280,
        height: 800,
        sizeBytes: 31130,
        blurDataURL: "data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACQAQCdASoQAAoAAwBSJZQAAqHyBeAA/vi6c7mVL+7Me/9Jj+6gqwaCLXTuwAAA",
      },
      {
        kind: "image",
        src: "/projects/repograde/repograde-mobile.webp",
        alt: "RepoGrade mobile home view showing the responsive hero heading and repository input",
        viewport: "mobile",
        label: "RepoGrade",
        sourceUrl: "https://repo-grade-web.vercel.app",
        capturedAt: "2026-12-10T06:25:04.421Z",
        width: 640,
        height: 1385,
        sizeBytes: 46888,
        blurDataURL: "data:image/webp;base64,UklGRoQAAABXRUJQVlA4IHgAAAAwBACdASoQACMAPs1UoUynpKMiNUgA8BmJZwDCgCzdP+5Xjpufh1lmEAAA/vB9QorI1PQwu7MxekBa5QzL/fKKzYFFVNTmgZrSkR7aSIkZLTDJQFSu6Gp5qTn39UZpucsdGtMcDVHSE++WdkYggfU8Ze/lw10UAAA=",
      },
    ],
    liveUrl: "https://repo-grade-web.vercel.app", featured: true, order: 1,
  },
  {
    ...provided, slug: "hindsight", accentSeed: "#AD63FB", name: "Hindsight", category: "AI", kind: "Local AI",
    tagline: "An offline memory tool for Windows that answers questions about your past activity and shows the evidence behind each answer.",
    role: "Solo project for the Supermemory localhost:6767 hackathon in July 2026.",
    stack: ["Python", "FastAPI", "Uvicorn", "JavaScript", "Supermemory Local", "Ollama", "WSL2", "pywin32", "Pillow"],
    features: ["Local capture of window titles, clipboard text, Chromium history, and screenshot OCR", "Natural-language recall with a timestamped evidence timeline", "Time filters, a daily digest, and a Win+H search overlay", "Capture pause, source toggles, domain exclusions, and memory deletion"],
    media: [
      {
        kind: "image",
        src: "/projects/hindsight/repo.webp",
        alt: "Hindsight offline activity recall interface showing natural-language question answering, timestamped evidence timeline, and time filters",
        viewport: "desktop",
        label: "Hindsight",
        sourceUrl: "https://raw.githubusercontent.com/meetkapadia1710-tech/hindsight/main/docs/demo.svg",
        capturedAt: "2026-12-10T06:25:06.270Z",
        width: 1280,
        height: 874,
        sizeBytes: 38304,
        blurDataURL: "data:image/webp;base64,UklGRoQAAABXRUJQVlA4WAoAAAAQAAAADwAACgAAQUxQSCsAAAABL0CQbePPvO3XiIj4aUFRGykQl4CRghT821l4YSCi/xMQprS99Q07y4UBAFZQOCAyAAAA0AEAnQEqEAALAAMAUiWMAALnhttgggAA/vaqt0gJHm4Pg+u0iGETx4T52PcvzloAAAA=",
      },
    ],
    repoUrl: "https://github.com/meetkapadia1710-tech/hindsight", featured: true, order: 2,
  },
  {
    ...provided, slug: "playhub", accentSeed: "#677D6E", name: "PlayHub (PickleRage)", category: "Web & mobile apps", kind: "Sports booking",
    tagline: "A mobile-first court booking app for pickleball and box cricket, built for Android and the web.",
    stack: ["React 19", "TypeScript", "Capacitor", "Tailwind CSS", "Leaflet", "Firebase", "Razorpay", "Framer Motion", "Vite", "Vitest"],
    features: ["Live court availability and reservations", "Google sign-in and Razorpay checkout", "Interactive venue map and Android push notifications", "Admin tools for managing venues, courts, bookings, and users"],
    media: [
      {
        kind: "image",
        src: "/projects/playhub/repo-1.webp",
        alt: "Blue outdoor pickleball court under floodlights beside a blue wall",
        viewport: "desktop",
        label: "Blue outdoor pickleball court under floodlights beside a blue wall",
        sourceUrl: "https://raw.githubusercontent.com/meetkapadia1710-tech/PickleRage_Booking/main/photos/court%201.jpeg",
        capturedAt: "2026-12-10T06:27:20.801Z",
        width: 1280,
        height: 720,
        sizeBytes: 56294,
        blurDataURL: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoQAAkAAwBSJQBdgB6RyxNogAD+3P6J569M7QK/lGe/DBktbbE8DUAcH6KN077JjFnSYQtiOkhxp+v2FDU5MAAA",
      },
      {
        kind: "image",
        src: "/projects/playhub/repo-2.webp",
        alt: "Floodlit blue pickleball courts beside an exterior stairway",
        viewport: "desktop",
        label: "Floodlit blue pickleball courts beside an exterior stairway",
        sourceUrl: "https://raw.githubusercontent.com/meetkapadia1710-tech/PickleRage_Booking/main/photos/court%202.jpeg",
        capturedAt: "2026-12-10T06:27:22.334Z",
        width: 1280,
        height: 720,
        sizeBytes: 56068,
        blurDataURL: "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAAAQAgCdASoQAAkAAwBSJZQCdAENdPnCS9wAAP7zEngZiVLH5WdMH5U5/gcDgV12l2riiNevKheNdmCDVypSj4p+23oDDc4CK3RVX9AAAAA=",
      },
    ],
    repoUrl: "https://github.com/meetkapadia1710-tech/PickleRage_Booking", featured: true, order: 3,
  },
  {
    ...provided, slug: "bd-buildcon-bhumi-developers", accentSeed: "#458CCE", name: "BD Buildcon LLP & Bhumi Developers", category: "Websites", kind: "Corporate websites",
    tagline: "Two internship-built corporate sites showcasing BD Buildcon’s industrial contracting work and Bhumi Developers’ real estate projects.",
    status: "shipped", role: "Web Development Intern",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Lenis", "Lucide React"],
    features: ["Filterable industrial project gallery with individual case pages", "Plant and machinery gallery for BD Buildcon", "Real estate portfolio covering upcoming, ongoing, and completed developments", "Responsive layouts with optimized imagery and deferred video on mobile"],
    media: [
      {
        kind: "image",
        src: "/projects/bd-buildcon-bhumi-developers/bd-buildcon-llp-desktop.webp",
        alt: "BD Buildcon LLP desktop website showing the Building modern infrastructure hero banner over a steel industrial construction site",
        viewport: "desktop",
        label: "BD Buildcon LLP",
        sourceUrl: "https://www.bdbuildcon.com/",
        capturedAt: "2026-12-10T06:25:14.817Z",
        width: 1280,
        height: 800,
        sizeBytes: 51300,
        blurDataURL: "data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAABQAgCdASoQAAoAAwBSJbACdAELYeaJtfNa48AA/sj31T0axKn90T4bCoTMXgrHenApcngw8BO9U5nK+u6U1MJmwAn+UAjjht8otE3/QqoPKPqmy7B4Y2hEMPjCTee1Q7/D9evBOUgAAA==",
      },
      {
        kind: "image",
        src: "/projects/bd-buildcon-bhumi-developers/bd-buildcon-llp-mobile.webp",
        alt: "BD Buildcon LLP mobile website showing the responsive industrial hero section and navigation bar",
        viewport: "mobile",
        label: "BD Buildcon LLP",
        sourceUrl: "https://www.bdbuildcon.com/",
        capturedAt: "2026-12-10T06:25:21.798Z",
        width: 640,
        height: 1385,
        sizeBytes: 39918,
        blurDataURL: "data:image/webp;base64,UklGRuQAAABXRUJQVlA4INgAAABQBQCdASoQACMAPt1cqE0opSQiKqwBEBuJZgCdMzFv/i2HeU3Q2XlFWt+aTQVs8o2rfAAA/vUikJQi8uFW8ebAVM3l8LsCxPZSZTMrzJw1JA2vpYT3NBWOSzs5WkYQFFj5VMWr6Ftl1Ow0O98MwsfdyOVNn0vAwJFCI8psv5QJ7wRp6m0toufsezIu+J8I9Y0V2faOilfRkA3dipUqzinRbcu0s4E2qrFvOqlHM/O9lbLarf/xYaKvoKth8kG+QpaHezEtKP0g7TBat2J73KBVOVgiyEWAAAA=",
      },
      {
        kind: "image",
        src: "/projects/bd-buildcon-bhumi-developers/bhumi-developers-desktop.webp",
        alt: "Bhumi Developers desktop website showing the Shaping Modern Spaces hero banner over an aerial residential layout",
        viewport: "desktop",
        label: "Bhumi Developers",
        sourceUrl: "https://www.bhumidevelopers.co.in/",
        capturedAt: "2026-12-10T06:25:41.091Z",
        width: 1280,
        height: 800,
        sizeBytes: 58346,
        blurDataURL: "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADQAQCdASoQAAoAAwBSJZwAApPzb6eGYAD+5gqDy7Hzk+up+7G67eHYIzYrms3dQoQGBEDP2yypJPEReNLaOltTTswBAAAA",
      },
      {
        kind: "image",
        src: "/projects/bd-buildcon-bhumi-developers/bhumi-developers-mobile.webp",
        alt: "Bhumi Developers mobile website showing the responsive residential hero layout and navigation menu",
        viewport: "mobile",
        label: "Bhumi Developers",
        sourceUrl: "https://www.bhumidevelopers.co.in/",
        capturedAt: "2026-12-10T06:25:57.620Z",
        width: 640,
        height: 1385,
        sizeBytes: 45080,
        blurDataURL: "data:image/webp;base64,UklGRpgAAABXRUJQVlA4IIwAAACQBACdASoQACMAPs1WokynpSMiNUgA8BmJZwAAaWwpBp6/327w8Ye1nNSzFAAA/tz9r9IRvBw9XXtkhIVf5XScgWL95dEM/gz+NWuaWJbB8RyNLAYdjUg3g60X0cCxp5N2rO4tLgFHselJq5dKtBGu0bLvTLv3MPiGOR0OsGwaxJnPfXGAcKJz9WhmAA==",
      },
    ],
    repoUrl: "https://github.com/meetkapadia1710-tech/BD_Buildcon",
    liveUrl: "https://www.bdbuildcon.com/",
    liveLinks: [
      { label: "BD Buildcon LLP", url: "https://www.bdbuildcon.com/" },
      { label: "Bhumi Developers", url: "https://www.bhumidevelopers.co.in/" },
    ],
    clientProject: true,
    featured: true,
    order: 4,
  },
  {
    ...provided, slug: "api-traffic-optimizer", accentSeed: "#E07B39", name: "API Traffic Optimizer", category: "Developer tools", kind: "Backend optimization",
    tagline: "An asynchronous FastAPI proxy that cuts duplicate upstream calls for public JSON GET requests.",
    status: "prototype", statusDetail: "Validated locally with a mock upstream API.",
    problem: "Repeated polling wastes upstream work. When a popular cache entry expires, simultaneous misses can also overwhelm the origin before the first response returns.",
    role: "Co-developed the prototype and co-authored the benchmark report with Neev Mendpara and Dishant Marchant.",
    stack: ["Python", "asyncio", "FastAPI", "Uvicorn", "HTTPX", "Redis", "React", "Vite"],
    features: [
      "SHA-256 cache keys normalize query parameter order while preserving repeated values and response variants.",
      "Matching requests share an asyncio future within one process. Expiring, token-checked Redis leases coordinate cache misses across instances.",
      "Authenticated and cookie-bearing requests bypass shared caching. Upstream error responses are never cached.",
      "A React dashboard tracks cache hits, upstream calls, and latency and lets developers simulate requests.",
    ],
    benchmark: {
      methodology: "The report compares direct access, in-memory caching, single-instance Redis, and Redis shared by two proxy instances across 72 cases and 1,608 HTTP requests. The benchmark ran on one workstation with a mock upstream and a fixed 50 ms response delay.",
      findings: [
        { workload: "Repeated queries", result: "The optimized modes made 1 upstream call instead of 30, a 96.67% reduction. In-memory caching lowered mean latency from 64.20 ms to 8.35 ms (86.99%)." },
        { workload: "Concurrent burst", result: "With 30 requests at concurrency 10, each optimized mode made 1 upstream call. Shared Redis across two instances lowered mean latency from 316.55 ms to 204.67 ms (35.34%)." },
        { workload: "Unique queries", result: "All 30 calls reached the origin. Mean latency rose 4.86% in memory mode and 30.15% with single-instance Redis." },
        { workload: "Simulated Redis outage", result: "Both Redis modes returned HTTP 503 without forwarding any fallback requests to the origin." },
      ],
      limitations: "The latency figures are specific to the local synthetic workload. Real network latency and different traffic patterns can change the trade-off. The prototype’s in-memory cache expires entries on access and has no size-based eviction.",
    },
    repoUrl: "https://github.com/DISHANT4714Y/API_TRAFFIC_OPTIMIZER", featured: true, order: 5,
  },
  {
    ...provided, slug: "learnflex", accentSeed: "#EAB308", name: "LearnFlex", category: "Web & mobile apps", kind: "DBMS project",
    tagline: "A team-built exam prep platform with topic practice, mock tests, daily challenges, and live quiz battles.",
    role: "Practice Mode on a five-person team.",
    stack: ["React 19", "Vite", "Tailwind CSS", "Node.js", "Express", "PostgreSQL", "Neon", "Socket.IO"],
    features: ["Practice quizzes and scoring rules for JEE, NEET, and UPSC", "Daily challenges and scheduled mock tests", "Live one-on-one quiz battles with matchmaking", "Leaderboards and study activity heatmaps"],
    repoUrl: "https://github.com/DhirGoplani/Learn_Flex", liveUrl: "https://learn-flex-yw72.vercel.app/HomePage", featured: true, order: 6,
  },
  {
    ...provided, slug: "mann-beauty-studio", accentSeed: "#864B4C", name: "Mann Beauty Studio", category: "Web & mobile apps", kind: "Progressive web app",
    tagline: "Two tools for Mann Beauty Studio, covering customer loyalty and daily staff attendance.",
    stack: ["React 19", "TypeScript", "Vite PWA", "Firebase", "Zustand", "Tailwind CSS", "Framer Motion", "SheetJS"],
    features: ["Visit tracking and redeemable rewards for customers", "Staff tools for managing loyalty offers and redeeming rewards", "Real-time attendance grid with monthly staff-hour summaries", "CSV attendance exports for payroll"],
    // Its public page is only a sign-in panel, so the project keeps its shape until there is a real picture.
    repoUrl: "https://github.com/meetkapadia1710-tech/Attendance-Manager", liveUrl: "https://mann-beauty-parlour.vercel.app", featured: true, order: 7,
  },
  {
    ...provided, slug: "wanderstay", accentSeed: "#7E9B3A", name: "WanderStay", category: "Web & mobile apps", kind: "Learning project",
    tagline: "An Airbnb-inspired learning project for browsing, listing, reviewing, and booking stays.",
    stack: ["Node.js", "Express", "EJS", "MongoDB", "Mongoose", "Passport", "Socket.IO", "Stripe", "Cloudinary"],
    features: ["Property listings with photo uploads", "User accounts, ratings, and reviews", "Real-time messaging between users", "Booking flow with Stripe integration"],
    featured: false, order: 8,
  },
  { ...provided, slug: "coastal-blue-carbon", name: "Coastal Blue Carbon Early Warning Platform", tagline: null, category: "Climate & energy", status: "concept", featured: false, order: 9 },
  { ...provided, slug: "hydrogen-ecosystem-map", accentSeed: "#35A09A", name: "Hydrogen Ecosystem Map", tagline: null, category: "Climate & energy", status: "concept", stack: ["Leaflet", "PostGIS"], featured: false, order: 10 },
  { ...provided, slug: "green-hydrogen-credits", name: "Blockchain-based Green Hydrogen Credits", tagline: null, category: "Climate & energy", status: "concept", featured: false, order: 11 },
  { ...provided, slug: "robustvision-privacy-lens", accentSeed: "#C163A1", name: "RobustVision / Privacy Lens", tagline: "Privacy-preserving ML exploration.", category: "AI", status: "concept", featured: false, order: 12 },
  { ...provided, slug: "peer-skill-swap", name: "Peer Skill Swap", tagline: null, category: "Web & mobile apps", status: "concept", featured: false, order: 13 },
  { ...provided, slug: "pocket-noticeboard", name: "Pocket NoticeBoard", tagline: null, category: "Web & mobile apps", status: "concept", featured: false, order: 14 },
  { ...provided, slug: "receipt-scanner", name: "Receipt Scanner Android app", tagline: null, category: "Web & mobile apps", status: "concept", featured: false, order: 15 },
  { ...review, slug: "agrisetu", name: "Agrisetu", tagline: "Agriculture information portal.", category: "Websites", order: 16 },
  {
    ...review, slug: "nexshell", name: "NexShell",
    tagline: "A team-built, PowerShell-inspired shell written in Go.",
    category: "Developer tools", role: "Five-person team.", stack: ["Go"],
    features: ["Interactive command execution with pipelines and file redirection", "Built-in commands, aliases, and history", "Sequential tasks configured in YAML"],
    order: 17,
  },
  // May overlap with API Traffic Optimizer; the relationship is unconfirmed.
  { ...review, slug: "academic-ai-optimizer", name: "AI Optimizer", tagline: "Academic design project.", category: "AI", order: 18 },
  { ...review, slug: "flight-booking-frontend", name: "Flight booking frontend", tagline: null, category: "Web & mobile apps", order: 19 },
  { ...review, slug: "gobooking", name: "GoBooking", tagline: "Booking-site frontend.", category: "Web & mobile apps", order: 20 },
  meetOSProject,
];

export function getPublicProjects(): Project[] {
  return projects.filter((project) => project.visibility === "public").toSorted((a, b) => a.order - b.order);
}

/** False when nothing but a name is known, so there is nothing to open. */
export function hasProjectDetails(project: Project): boolean {
  return Boolean(project.tagline || project.problem || project.role || project.stack?.length || project.features?.length || project.media?.length || project.repoUrl || project.liveUrl);
}

/** The projects with a page of their own. */
export function getProjectPages(): Project[] {
  return getPublicProjects().filter(hasProjectDetails);
}

export function getFeaturedProjects(): Project[] {
  return getPublicProjects().filter((project) => project.featured);
}

export function getProjectBySlug(slug: string): Project | null {
  return getProjectPages().find((project) => project.slug === slug) ?? null;
}

export function getCurrentlyBuildingProject(): Project | null {
  return getPublicProjects().find((project) => project.currentlyBuilding) ?? null;
}

// Copy for /projects only. Project facts above remain the source of truth.
export const projectCatalogCopy = {
  collectionLabel: "Built, building, and imagining.",
  filters: {
    label: "Filter projects",
    category: "Category",
    status: "Status",
    allCategories: "All categories",
    allStatuses: "All statuses",
    noStatus: "Without a status",
    clear: "Clear filters",
  },
  statusLabels: { shipped: "Shipped", "in-progress": "In progress", prototype: "Prototype", concept: "Concept" },
  groups: {
    featured: { title: "Featured", description: "Selected builds across interfaces, systems, and applied AI." },
    more: { title: "More Projects", description: "More of the work, from team projects to learning by building." },
    explorations: { title: "Explorations & Ideas", description: "Concepts and early prototypes, not finished products." },
  },
  explorationLabels: { prototype: "Prototypes", concept: "Concepts" },
  groupNavigationLabel: "Project groups",
  previewLabel: "Quick preview",
  previewOf: (name: string) => `Quick preview of ${name}`,
  previewClose: "Close project preview",
  openLabel: "View project",
  stackLabel: "Technology stack",
  repoLabel: "View code",
  liveLabel: "Visit live site",
  clientProjectNote: "Client project",
  detailLabel: "Project details",
  conceptNote: "An idea to explore; not a finished product.",
  prototypeNote: "Prototype; not a finished product.",
  empty: { title: "No projects in this combination.", description: "Try another category or status, or clear the filters to see the full collection." },
  resultsLabel: (visible: number, total: number) => `Showing ${visible} of ${total} ${total === 1 ? "project" : "projects"}`,
  groupCountLabel: (count: number) => `${count} ${count === 1 ? "project" : "projects"}`,
};

// Copy for project detail pages; unknown project facts above stay null.
export const projectDetailCopy = {
  eyebrow: "Project",
  overview: "Overview",
  problem: "The problem",
  role: "My role",
  stack: "Stack",
  features: "Key features",
  benchmark: "Benchmark results",
  media: "Gallery",
  reflection: "Challenges & lessons",
  challenges: "Challenges",
  lessons: "Lessons learned",
  links: "Explore the project",
  repo: "View code",
  demo: "Visit live site",
  clientProjectNote: "Client project",
  status: "Status",
  onThisPage: "On this page",
  sectionNavigation: "Project sections",
  desktop: "Desktop",
  mobile: "Mobile",
  openPicture: "open full-size screenshot",
  pictureView: (mobile: boolean) => mobile ? "Mobile view" : "Desktop view",
  previousPicture: "Previous screenshot",
  nextPicture: "Next screenshot",
  closePicture: "Close image preview",
  projectNavigation: "Previous and next projects",
  toolbar: { label: "Project actions", pictures: "Screenshots", share: "Share project", copied: "Link copied", failed: "Could not copy the link" },
  previous: "Previous project",
  next: "Next project",
  conceptNote: "This is a concept, not a finished product.",
  prototypeNote: "This is a prototype, not a finished product.",
  videoFallback: "Open video",
  statusLabels: projectCatalogCopy.statusLabels,
};
