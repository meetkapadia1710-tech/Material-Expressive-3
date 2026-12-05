# Content & Claims Verification Checklist

> Audit across all routes and data sources (`portfolio/content/*` and hardcoded component claims).  
> **Note:** No content was modified. Leave the **My answer** column to record your decisions before editing `portfolio/content/*` or components.  
> **External URL HTTP check summary:** All 25 external URLs in `portfolio/content/*` returned HTTP `200` except `https://www.linkedin.com/in/meet-kapadia17` (`HTTP 999`), `https://leetcode.com/u/Code-Hacker_17/` (`HTTP 403` bot gate), and `https://meet-os-eight.vercel.app` (`HTTP 200` after redirect to `https://meetdevos.vercel.app/`).  
> **Reference note on `AUDIT_REPORT.md` Section 8:** `AUDIT_REPORT.md` is not present on disk or in git history; open verification items tracked in `PHASE_45_FIX_LOG.md` (commit `3c4d8b9`) are included below.

---

## Global / Shared Data (`profile.ts`, `links.ts`, `site-url.ts`, Navigation)

| File & Line | Current text / value | Why it is flagged | My answer |
| --- | --- | --- | --- |
| `portfolio/content/profile.ts:7` | `location: { region: "Gujarat", country: "India", label: "Ahmedabad, Gujarat, India" }` | Location says Ahmedabad, whereas internship entry cites Bharuch and university is IIIT Vadodara; confirm desired public city/home label. | |
| `portfolio/content/profile.ts:10-18` | `degree: "B.Tech", field: "Computer Science and Engineering", institution: "IIIT Vadodara", startYear: 2024, endYear: 2028, cgpa: 8.31, cgpaScale: null` | Confirm current official CGPA (`8.31`), expected graduation year (`2028`), and whether scale (`10.0`) should be explicit in content layer. | |
| `portfolio/content/profile.ts:21-38` | `statusLabel: "Open to SDE & Full-Stack Internships"`, `period: "2026–2027"`, `"Usually available 9am–10pm IST"`, `"Typical response time: within 24 hours"` | Availability status, 9am–10pm IST hours, and 24-hour reply promise are self-asserted commitments (previously confirmed in Phase 45; re-confirm current validity). | |
| `portfolio/content/links.ts:7` | `linkedin: { href: "https://www.linkedin.com/in/meet-kapadia17", verification: "provided" }` | Automated check returned **HTTP 999** (LinkedIn anti-bot status); manually verify URL opens your live profile in a browser. | |
| `portfolio/content/links.ts:8` | `leetcode: { href: "https://leetcode.com/u/Code-Hacker_17/", verification: "provided" }` | Automated check returned **HTTP 403** (Cloudflare/bot gate); confirm handle and public profile visibility in browser. | |
| `portfolio/content/links.ts:11` | `codolio: { value: "Lucifer_17", href: "https://codolio.com/profile/Lucifer_17", verification: "unverified" }` | Marked `verification: "unverified"` (currently filtered out in UI); confirm whether to verify or remove. | |
| `portfolio/content/links.ts:12` & `portfolio/content/profile.ts:75` | `resume: { href: "https://miniresumemeet.vercel.app", verification: "unverified" }` | Marked `verification: "unverified"` in `links.ts` even though Home hero CTA links directly to it (`HTTP 200`); confirm if external mini-resume is up to date vs `/resume`. | |
| `portfolio/lib/site-url.ts:1` | `DEFAULT_SITE_ORIGIN = "https://meet-material-portfolio.vercel.app"` | Canonical site URL default; confirm exact production domain before final deployment. | |

---

## Home Page (`/`, `home-page.tsx`, `lanyard-theme.ts`)

| File & Line | Current text / value | Why it is flagged | My answer |
| --- | --- | --- | --- |
| `portfolio/content/profile.ts:76` & `portfolio/content/projects.ts:34,37` | `"Currently building" RepoGrade` (`currentlyBuilding: true`, while `status: "shipped"`, `statusDetail: "Live on Vercel."`) | `RepoGrade` is marked both `status: "shipped"` and `"Currently building"` in the hero status banner, and `repoUrl` is `null`; confirm if it is still actively being built and whether repo URL should stay private. | |
| `portfolio/components/home/home-page.tsx:279` | `"DSA & System Design Mastery"` (fallback when `leetCodeStats` is `null`) | Promotional `"Mastery"` phrasing hardcoded directly in JSX outside `portfolio/content/*`. | |
| `portfolio/components/home/home-page.tsx:286-289` | `8+ Full-Stack Builds` (`"Next.js · FastAPI · Postgres"`) | Hardcoded numeric count (`8+`) and stack subtitle in component JSX; no dynamic link to `projects.ts` count (public shipped count differs from `8+`). | |
| `portfolio/components/home/home-page.tsx:294-297` | `8.31` (`"CGPA · B.Tech CSE"`, `"IIIT Vadodara (2024–2028)"`) | Hardcoded in `home-page.tsx` JSX instead of reading `profile.education` tokens (`profile.ts:10-18`). | |
| `portfolio/components/home/home-page.tsx:302-305` | `100% Local-First AI Focus` (`"Ollama · Supermemory Hackathon"`) | Promotional hardcoded `"100%"` percentage metric with no source in `portfolio/content/*`. | |
| `portfolio/components/motion/lanyard-theme.ts:111,132,136,185,222-230,259` | `"PORTFOLIO · 2026"`, `"DESIGN ENGINEER · DEVELOPER"`, `"IIIT VADODARA · B.TECH CSE"`, `"MK-2024-CSE-0831"`, `"in/meet-kapadia17"` | Hardcoded strings in 3D lanyard SVG pass: `"DESIGN ENGINEER"` title differs from `profile.headline`, synthetic badge ID `MK-2024-CSE-0831` embeds CGPA/year without content source. | |

---

## Projects Catalog & Detail Pages (`/projects`, `/projects/[slug]`, `projects.ts`)

| File & Line | Current text / value | Why it is flagged | My answer |
| --- | --- | --- | --- |
| `portfolio/content/projects.ts:27` | `meetOSProject.liveUrl: "https://meet-os-eight.vercel.app"` | Returns HTTP `200` after **redirecting** to `https://meetdevos.vercel.app/`; confirm whether to update canonical `liveUrl` and add `repoUrl` (`null`). | |
| `portfolio/content/projects.ts:31-38` | `RepoGrade` (`liveUrl: "https://repo-grade-web.vercel.app"`, `repoUrl: null`) | No public repository URL; tagline/features claim GitHub Action + browser extension + inline grades—confirm all listed components exist and are live. | |
| `portfolio/content/projects.ts:40-46` | `Hindsight` (`role: "...hackathon in July 2026"`, `repoUrl: .../hindsight`, `liveUrl: null`) | Date `"July 2026"` in future relative to earlier timeline milestones / confirm exact month & year of hackathon and `"100% local"` claim accuracy. | |
| `portfolio/content/projects.ts:48-57` | `PlayHub (PickleRage)` (`"Razorpay checkout"`, `"Android push notifications"`) | Promotional/production capability claim (Razorpay checkout + push notifications); confirm live payment/notification mode and whether a live URL exists. | |
| `portfolio/content/projects.ts:59-68` | `BD Buildcon LLP & Bhumi Developers` (`repoUrl: .../BD_Buildcon`, `liveUrl: https://bd-buildcon.vercel.app`) | Entry covers **two** corporate sites (`BD Buildcon` and `Bhumi Developers`), yet only `BD_Buildcon` repo/live URL is provided; confirm Bhumi Developers URL or separate permission. | |
| `portfolio/content/projects.ts:70-93` | `API Traffic Optimizer` (`"96.67% reduction"`, `"86.99%"`, `"35.34%"`, `"72 cases and 1,608 HTTP requests"`) | Specific numeric benchmark metrics credited to 3 authors (Meet + Neev Mendpara + Dishant Marchant); confirm benchmark numbers match repository report and if you want repo link kept on `DISHANT4714Y`. | |
| `portfolio/content/projects.ts:95-118` | `LearnFlex`, `Mann Beauty Studio`, `WanderStay` | `LearnFlex` points to third-party fork `DhirGoplani/Learn_Flex`; `WanderStay` has `repoUrl: null` & `liveUrl: null`; `Mann Beauty Studio` claims `"Real-time attendance grid"` / `"payroll"`. Confirm all scopes. | |
| `portfolio/content/projects.ts:119-125` | `coastal-blue-carbon` .. `receipt-scanner` (7 `status: "concept"` entries) | Missing taglines, categories, repos, or descriptions—placeholders for concepts. Confirm which should remain public vs hidden. | |
| `portfolio/content/projects.ts:126-137` | `Agrisetu`, `NexShell`, `AI Optimizer`, `Flight booking frontend`, `GoBooking` | All 5 have `visibility: "review", verification: "unverified"` with `reviewNote: "Earlier work; review before publishing."` (especially `AI Optimizer`: note flags possible overlap with `API Traffic Optimizer`). | |

---

## About Page (`/about`, `about-page.tsx`, `profile.ts`)

| File & Line | Current text / value | Why it is flagged | My answer |
| --- | --- | --- | --- |
| `portfolio/components/about/about-page.tsx:44-63` | `"Grounded in Reality: No synthetic AI fluff..."`, `"Zero cloud dependency"`, `"M3 Expressive Aesthetics"`, `"Strong DSA base (...)"` | 4-tile `"How I Build"` section prose is hardcoded in TSX component rather than `portfolio/content/*`; contains subjective quality claims (`"rigorous edge-case testing"`). | |
| `portfolio/components/about/about-page.tsx:69-83` | `"Daily environment: Neovim / VS Code, Windows Terminal, Arch / WSL, TypeScript, Go, Python, Next.js, Turborepo, PostgreSQL, Blender"` | `"Daily environment"` tooling strip is hardcoded in component TSX with no source in `portfolio/content/*`; confirm tool list reflects actual daily use. | |
| `portfolio/content/profile.ts:112-131` | `"Corporate Internship"`, `"19 May – 25 July 2026"`, `"Bhumi Developers / BD Buildcon LLP"` | Dates `May–July 2026` & location `"Bharuch"`; both `"Certificate of internship"` and `"Letter of recommendation"` have `url: null` (`Available on request`). Confirm exact dates/org naming. | |
| `portfolio/content/profile.ts:133-148` | `"Supermemory Hackathon"`, `"July 2026"`, `"Architected 100% local Windows AI memory... Zero cloud dependency"` | Slightly stronger phrasing (`"Architected 100% local..."`) than `achievements.ts`; verify date & phrasing consistency. | |
| `portfolio/content/profile.ts:168-184` | `"Systems Architecture"`, `"Late 2026"`, `"RepoGrade & M3 Expressive Architecture"`, `current: true` | Date `"Late 2026"` & promotional description (`"fluid physics interactions with spring kinematics"`, `"M3 Color Science"`) marked `current: true` without content verification. | |
| `portfolio/content/profile.ts:200-237` | `9bit Technical Community (Oct 2024 – Present)`, `Dot Design Club (Aug 2025 – Present)`, `Obscura Photography Club (Aug 2025 – Present)` | Club memberships and start months/years have no external links or verification source; confirm active dates/roles. | |
| `portfolio/content/profile.ts:363-390` | `Cosmos Castle International School` (Class XII, `2024`, `89.8%`), `Sanskar Vidhya Bhavan` (Class X, `2022`, `92.33%`) | Board examination percentages without supporting transcript links in content layer. | |

---

## Skills Page (`/skills`, `skills.ts`, `skills-interactive-view.tsx`, `code-craftsmanship-showcase.tsx`, `learning-roadmap.tsx`)

| File & Line | Current text / value | Why it is flagged | My answer |
| --- | --- | --- | --- |
| `portfolio/content/skills.ts:16,27,57-83` | `Go`, `React Three Fiber`, `AI / ML` (`RAG` marked `"hands-on"`), `Claude Code`, `Blender` | Listed as `"hands-on"` without proficiency levels (per schema comment, `"hands-on"` means supplied skill only); confirm each tool stays `"hands-on"` vs `"study"`. | |
| `portfolio/components/skills/code-craftsmanship-showcase.tsx:20-201,254-255` | `"Engineering Depth"`, `"Code Craftsmanship Showcase"` (`useSpringVelocity.ts`, `schema.ts`, `stream_analysis.py`) | Illustrative snippet files (`useSpringVelocity.ts`, `RepoGrade schema.ts`, `Hindsight stream_analysis.py`) and copy (`"Zero-cloud dependencies"`) are hardcoded directly inside TSX, not imported from actual project repos or `content/*`. | |
| `portfolio/components/skills/learning-roadmap.tsx:11-66` | `"Distributed Systems & Consensus (Phase 3)"`, `"Kubernetes (Phase 2)"`, `"WebAssembly (Phase 1)"`, `"Advanced Go Systems (Phase 4 • Production Ready)"`, `"Agentic AI (Phase 3)"` | Hardcoded roadmap claims `"Core Language Mastery"` and `"Phase 4 • Production Ready"` / `"Benchmarked against standard library"` for Go, plus K8s/Raft/Wasm, directly contradicting `skills.ts:106` which classifies `"Concurrency / systems in Go"` as **`learning`**! | |

---

## Achievements Page (`/achievements`, `achievements.ts`, `coding-profiles-section.tsx`, `leetcode-widget.tsx`, `github-section.tsx`, `github-heatmap.tsx`)

| File & Line | Current text / value | Why it is flagged | My answer |
| --- | --- | --- | --- |
| `portfolio/content/achievements.ts:6-10` | `Web Development Intern`, `Bhumi Developers / BD Buildcon LLP`, `19 May – 25 July 2026`, `documents: url: null` | Same internship entry as `profile.ts`; missing verification PDFs (`url: null`). | |
| `portfolio/content/achievements.ts:13-27` | `Supermemory localhost:6767`, `Jul 2026`, `48-hour build` | Confirms solo 48-hour build submission (`https://github.com/meetkapadia1710-tech/Hindsight`), **does not claim finalist**. | |
| `portfolio/content/achievements.ts:28-38` | `Bharatiya Antariksh Hackathon 2026`, `ISRO / Hack2skill`, `"National idea stage"`, `documents: url: null` | Claims participation certificate in ISRO / Hack2skill hackathon (`url: null`); confirm certificate link if available. | |
| `portfolio/content/achievements.ts:39` | `Adobe hackathon`, `description: "Round 2"`, `verification: "unverified", visibility: "review"` | Explicitly flagged `"Verify Round 2 before showing publicly"` (currently hidden from public render). Confirm outcome/removal. | |
| `portfolio/content/achievements.ts:204-211` | `academicHonorsAndLeadership`: `"Solo project finalist in Supermemory localhost:6767..."`, `badge: "Finalist / Participant"` | **Conflict / Unverified Finalist Claim:** `academicHonorsAndLeadership` (note: exported array in `achievements.ts:195`—verify if surfaced anywhere or stale data!) claims **`"finalist"`** in Supermemory hackathon, whereas `hackathons:13-27` & `aboutMilestones:133-148` make no finalist claim! | |
| `portfolio/content/achievements.ts:212-219` | `badge: "Community Lead"`, `"Active technical contributor and coordinator in 9bit Technical Community..."` | Claims `"Community Lead"` & `"coordinator"` role; `profile.ts:201-237` lists club membership without `"Lead"`/`"coordinator"` title. | |
| `portfolio/content/achievements.ts:43-58` | `NVIDIA — Fundamentals of Deep Learning`, `Sep 2026` (`2026-09-05`), `iCYD7o4TQD2sk23TRgpwJA` | Date `Sep 2026`; local `/certificates/nvidia-deep-learning.pdf` exists on disk and verify URL `https://learn.nvidia.com/certificates?id=iCYD7o4TQD2sk23TRgpwJA` returned HTTP `200`. Confirm details on certificate PDF match exact title/date. | |
| `portfolio/content/achievements.ts:60-70` | `Oracle Cloud Infrastructure 2025 Generative AI Professional`, `credentialId: "Oracle Certified Professional"`, `url: "https://catalog-education.oracle.com"` | `credentialId` holds a descriptive label rather than a real alphanumeric certificate ID, and verification URL points to Oracle catalog homepage rather than your personal Oracle CertView transcript link. | |
| `portfolio/content/achievements.ts:72-81` | `Full Stack Web Development (Delta, MERN)`, `Apna College`, `2024`, `"Intensive 400+ hours..."`, `url: null` | Unverified `"400+ hours"` hour claim and no certificate URL (`url: null`). | |
| `portfolio/content/achievements.ts:83-92` | `AI Workshop`, `IIT Bombay`, `2024`, `url: null` | No certificate URL or specific event/month details (`url: null`). | |
| `portfolio/content/achievements.ts:124-137` | `codeChefManualSnapshot`: `rating: 1462, highestRating: 1475, stars: 2, division: "Div 3", checkedAt: "2026-11-11"` | Static manual snapshot (`source: "manual"`). Confirm if rating (`1462`, 2★, Div 3) and `checkedAt` date (`2026-11-11`) need refreshing. | |
| `portfolio/components/achievements/leetcode-widget.tsx:263-270` & `platform-profile-card.tsx:146-152` | `"Live"` badge / `"Cached · As of ..."` / `"Revalidation interval: 60 min"` / `"Interview Sweet Spot"` | Live/cached status reflects ISR `revalidate = 3600` (hourly server revalidation + client cache fallback, not WebSocket real-time sync); confirm `"Live"` badge wording accurately reflects hourly cached data. | |

---

## Contact & Resume Pages (`/contact`, `/resume`, `contact-page.tsx`, `resume-page.tsx`, `PHASE_45_FIX_LOG.md`)

| File & Line | Current text / value | Why it is flagged | My answer |
| --- | --- | --- | --- |
| `portfolio/components/contact/contact-page.tsx:179` | `"you'll receive a response shortly"` + LiveStatusCard `"within 24 hours"` | Hardcoded assurance in submit confirmation (`contact-page.tsx:179`) plus `24 hours` SLA (`profile.ts:37`); confirm both. | |
| `portfolio/components/contact/contact-page.tsx:301-302` | `"Verified Resume"`, `"Inspect verified coursework, credentials, competitive metrics..."` | Promotional `"Verified Resume"` heading and `"verified"` label when several coursework/CGPA/certificate documents on the resume remain self-reported (`"provided"`). | |
| `portfolio/components/resume/resume-page.tsx:42-91,173,198-200` | `handleCopyText` template string (`CGPA: 8.31 / 10.0`), JSX `CGPA: 8.31 / 10.0`, `"Architected and shipped... performance optimization"`, hardcoded skills array | **Data drift / mismatch:** `resume-page.tsx:50` & `173` hardcode `/ 10.0` even when `profile.education.cgpaScale` is `null`; `resume-page.tsx:86-90` hardcodes a static skills list separate from `skills.ts`; lines `57-58` & `198-200` expand Bhumi internship bullets beyond `achievements.ts:8`! | |
| `PHASE_45_FIX_LOG.md` (commit `3c4d8b9`) — Section 8 / Open Audit Items | `NEXT_PUBLIC_WEB3FORMS_KEY` in local `.env` files (unused in code); full git-history secret scan (`gitleaks`); canonical URL & env confirmation; CSP `report-only` vs nonce enforcement | Open security/deployment confirmation items carried forward from the Phase 45 audit (`PHASE_45_FIX_LOG.md`). Confirm whether `NEXT_PUBLIC_WEB3FORMS_KEY` can be removed from local/Vercel env and whether `gitleaks` should be run before release. | |
