# Phase 53 Content & Project Media Log

## Part A: Content Decisions Applied

Every content update below aligns components, structured data, tests, and metadata with `portfolio/content/*` as the single source of truth. No metrics, credentials, or URLs were invented; unknown fields remain `null`.

### 1. Exact Before -> After Content Updates

| Item | Target(s) | Before | After |
| --- | --- | --- | --- |
| Supermemory hackathon | `portfolio/content/achievements.ts` (`academicHonorsAndLeadership`), `CONTENT_CHECKLIST.md` | Claimed `"Solo project finalist in Supermemory localhost:6767..."` with badge `"Finalist / Participant"` | Removed `"finalist"` claim and badge; kept solo 48-hour hackathon build (`Hindsight`) as supplied. |
| 9bit Technical Community | `portfolio/content/achievements.ts`, `CONTENT_CHECKLIST.md` | `badge: "Community Lead"`, `"Active technical contributor and coordinator..."` | `badge: "Member"`, `"Member of 9bit Technical Community, alongside creative contributions to Dot Design Club and Obscura Photography Club."` |
| Go & learning roadmap | `portfolio/content/skills.ts`, `portfolio/components/skills/{learning-roadmap,code-craftsmanship-showcase,skills-interactive-view}.tsx` | Hardcoded roadmap in TSX claimed `"Core Language Mastery"`, `"Phase 4 • Production Ready"`, `"Benchmarked against standard library"` for Go | Added `level: "Basic to intermediate"` on Go in `skills.ts`; moved roadmap & craftsmanship copy/snippets into `skills.ts`; toned down all five roadmap tracks to match `study` / `learning` status without mastery/production claims. |
| Top 8 featured projects & Home stat tile | `portfolio/content/projects.ts`, `portfolio/components/home/home-page.tsx`, `portfolio/content/profile.ts` | `8+ Full-Stack Builds` hardcoded in Home JSX; `wanderstay` in `featured: true` | `featured: true` set on the Top 8 builds listed below; `wanderstay` set `featured: false` (`More Projects`); Home tile derives `featured.length` (`8`); removed hardcoded `"DSA & System Design Mastery"` and `"100% Local-First AI Focus"`. |
| Availability | `portfolio/content/profile.ts` | `"Usually available 9am–10pm IST"`, `"Typical response time: within 24 hours"` | Retained unchanged. |
| Oracle certification | `portfolio/content/achievements.ts`, `portfolio/components/achievements/certificate-modal.tsx` | `credentialId: "Oracle Certified Professional"`, `url: "https://catalog-education.oracle.com"` | Set `credentialId: null`, `url: null`, `documents: null`; UI hides ID chip and verify link while `null`. |
| Apna College course | `portfolio/content/achievements.ts` | `"Intensive 400+ hours full-stack development curriculum..."` | `"Full-stack development curriculum with hands-on capstone projects..."` (removed hour count). |
| Location | `portfolio/content/profile.ts`, `portfolio/components/home/home-page.tsx`, `portfolio/components/about/about-page.tsx`, `portfolio/components/resume/resume-page.tsx`, `portfolio/app/{achievements,projects/[slug]}/page.tsx`, `portfolio/components/motion/lanyard-theme.ts` | `"Ahmedabad, Gujarat, India"` + hardcoded `"Ahmedabad"` in JSON-LD | Normalized to `"Gujarat, India"` everywhere (`GUJARAT, INDIA` on 3D lanyard). |
| MeetOS live URL | `portfolio/content/projects.ts` | `the previous deployment URL` | `https://meetdevos.vercel.app/` |
| RepoGrade building flag | `portfolio/content/projects.ts`, `portfolio/components/home/home-page.tsx` | `status: "shipped"` AND `currentlyBuilding: true` (`"Currently building"` hero banner shown) | `currentlyBuilding` removed; `getCurrentlyBuildingProject()` returns `null`; Home cleanly omits the banner while keeping banner markup reusable if another project sets `currentlyBuilding: true`. |
| BD Buildcon & Bhumi Developers links | `portfolio/content/projects.ts`, `portfolio/content/types.ts`, `portfolio/lib/project-catalog.ts`, `portfolio/components/...` | Single `liveUrl: "https://bd-buildcon.vercel.app"` | Added `ProjectLiveLink` / `liveLinks` & `clientProject: true`: `BD Buildcon LLP` (`https://www.bdbuildcon.com/`) and `Bhumi Developers` (`https://www.bhumidevelopers.co.in/`). Removed `bd-buildcon.vercel.app`. |
| Contact resume card | `portfolio/content/contact.ts`, `portfolio/components/contact/contact-page.tsx` | Label `"Verified Resume"`, `"Inspect verified coursework, credentials..."` | Label `"Resume"`, `"Browse coursework, projects, technical skills, and experience, or copy plain text for applications."` |
| Profile links | `portfolio/content/links.ts` | `linkedin: .../meet-kapadia17` (`provided`), `leetcode: ...` (`provided`) | `linkedin: "https://www.linkedin.com/in/meet-kapadia17/"` and `leetcode: "https://leetcode.com/u/Code-Hacker_17/"`, both `verification: "confirmed by owner"`. |
| Resume & 3D Lanyard consistency | `portfolio/components/resume/resume-page.tsx`, `portfolio/components/motion/lanyard-theme.ts`, `portfolio/components/about/about-page.tsx` | Resume hardcoded `"/ 10.0"`, static skills array, and extra internship bullets; Lanyard hardcoded `"MK-2024-CSE-0831"` and `"DESIGN ENGINEER · DEVELOPER"` | Resume renders strictly from content files (`profile`, `links`, `experience`, `certifications`, `projects`, `skills`); About principles/daily environment moved into `profile.ts`; Lanyard drops `"MK-2024-CSE-0831"` and aligns to `profile.headline`. |

### 2. Top 8 Featured Projects (`featured: true`)

| Order | Slug | Selection Reason |
| --- | --- | --- |
| 1 | `repograde` | Shipped full-stack Next.js 15 + Go + PostgreSQL tooling with live Vercel deployment, multi-dimension AST/README analysis, GitHub Action, and browser extension. |
| 2 | `hindsight` | Complete solo 48-hour build with public GitHub repository, local OCR/FastAPI/Ollama recall pipeline, timeline UI, and documented demo architecture. |
| 3 | `playhub` | Public React 19 + Capacitor Android/web court booking codebase with Razorpay integration, Leaflet maps, push notifications, and venue imagery. |
| 4 | `bd-buildcon-bhumi-developers` | Production internship delivery of two live client corporate sites (`bdbuildcon.com` and `bhumidevelopers.co.in`) with Next.js, Lenis, and responsive galleries. |
| 5 | `api-traffic-optimizer` | Deep backend FastAPI/Redis lease-coordination prototype with a 72-case / 1,608-request benchmark study and reproducible trade-off limitations *(classified under `#projects-explorations` in `/projects` because `status: "prototype"` takes catalog priority over `featured`)*. |
| 6 | `learnflex` | Deployed PostgreSQL/Neon + Socket.IO exam-prep platform with live URL (`learn-flex-yw72.vercel.app/HomePage`) and public repository covering team-built Practice Mode. |
| 7 | `mann-beauty-studio` | Live deployed React/Firebase PWA combining customer loyalty and staff attendance tracking backed by a public repository. |
| 8 | `meetos` | Live shipped macOS-inspired interactive workspace (`meetdevos.vercel.app`) with state-preserving window/space architecture and full case study notes. |

*(Moved `wanderstay` (`featured: false`) to **More Projects** because it has no live URL or public repository link.)*

### 3. Finding on `bd-buildcon.vercel.app`
- Verified via live HTTP inspection: `https://bd-buildcon.vercel.app/` serves `<title>BD Buildcon LLP | Industrial EPC Contractor, Bharuch, Gujarat</title>`, matching the production domain `https://www.bdbuildcon.com/`. It does **not** serve Bhumi Developers, so removing `bd-buildcon.vercel.app` in favor of `https://www.bdbuildcon.com/` + `https://www.bhumidevelopers.co.in/` avoids duplicate URLs.

### 4. Location Audit (`Ahmedabad` / `Bharuch`) & Subjective Claims Check
- **Remaining `"Ahmedabad"` matches across code/content**: **0**.
- **Remaining `"Bharuch"` matches across code/content**:
  1. `portfolio/content/achievements.ts:8`: `"Built two production corporate sites in Bharuch."` *(kept per instruction — internship entry)*
  2. `portfolio/content/profile.ts:117`: `"Built two production corporate sites in Bharuch."` *(kept per instruction — internship entry)*
  *(Plus `"Bharuch"` spelling entry in `portfolio/cspell.json:18`.)*
- **Flagged subjective / illustrative copy moved into `content/*` for owner review**:
  - `portfolio/content/profile.ts` (`aboutCopy.principles`): `"No synthetic AI fluff..."`, `"edge-case testing"`, `"strong DSA base"`.
  - `portfolio/content/skills.ts` (`craftsmanshipCopy`, `craftsmanshipSnippets`): illustrative code snippets (`useSpringVelocity.ts`, `schema.ts`, `stream_analysis.py`) and phrases (`"Zero-cloud dependencies"`, `"Fluid Material 3 Expressive springs"`).
- **Remaining explicit `null` placeholders for owner input**:
  - Oracle GenAI (`oracle-genai`): `credentialId: null`, `url: null`, `documents: null`.
  - Internship documents (`bhumi-internship`): `Certificate of internship` & `Letter of recommendation` `url: null`.
  - Hackathon / workshop certificates (`bharatiya-antariksh`, `delta-mern`, `iit-bombay-ai`): `url: null`.
  - `RepoGrade` (`repograde`): `repoUrl: null`; `Hindsight`: `liveUrl: null`; `PlayHub`: `liveUrl: null`; `MeetOS`: `repoUrl: null`; `API Traffic Optimizer`: `liveUrl: null`.

---

## Part B: Live Project Screenshots, UI Integration & Verification

### 1. Capture Script (`portfolio/scripts/capture-project-shots.mjs`, `npm run shots`)
- Safe Chromium Playwright capture (`1440×900` desktop + `390×844` mobile at `2×` DPR, `deviceScaleFactor: 2`), idempotent capture, blur data URI + **one single crisp `.webp` per unique desktop/mobile viewport** (`1280px` desktop, `640px` mobile, adaptive WebP quality `<= 58 KB`), cookie-overlay hiding CSS, login/blank/uniform-frame guards (`stdev < 10` / login inputs/buttons), and `meetkapadia1710-tech`-owned GitHub README/asset extraction. Zero multi-width or duplicate `.avif`/`.webp` copies remain in `portfolio/public/projects/`, and legacy duplicate `portfolio/public/meetos-desktop.webp` was removed.

| Project | Source Used | Resolution | File (`public/projects/...`) | Size | Outcome |
| --- | --- | --- | --- | --- | --- |
| `repograde` | `https://repo-grade-web.vercel.app` | `1280×800` (D) · `640×1385` (M) | `repograde/repograde-desktop.webp`, `repograde/repograde-mobile.webp` | `31.1 KB` (D) · `46.9 KB` (M) | Captured |
| `hindsight` | `meetkapadia1710-tech/hindsight/main/docs/demo.svg` | `1280×874` (D) | `hindsight/repo.webp` | `38.3 KB` | Captured |
| `playhub` | `PickleRage_Booking/main/photos/court {1,2}.jpeg` | `1280×720` (×2 D) | `playhub/repo-1.webp`, `playhub/repo-2.webp` | `56.3 KB` · `56.1 KB` | Captured |
| `bd-buildcon-bhumi-developers` | `bdbuildcon.com` & `bhumidevelopers.co.in` | `1280×800` (D) · `640×1385` (M) (×2 sites) | `bd-buildcon-llp-{desktop,mobile}.webp`, `bhumi-developers-{desktop,mobile}.webp` | `51.3 KB` / `39.9 KB` (BD) · `58.3 KB` / `45.1 KB` (Bhumi) | Captured |
| `mann-beauty-studio` | `https://mann-beauty-parlour.vercel.app` | `1280×800` (D) · `640×1385` (M) | `mann-beauty-studio/mann-beauty-studio-{desktop,mobile}.webp` | `22.3 KB` (D) · `19.1 KB` (M) | Captured |
| `meetos` | Live URL gated (`MK / Click to log in`, `stdev 7.33`); preserved existing desktop screenshot | `1280×800` (D) | `meetos/meetos-desktop.webp` | `53.5 KB` | Fallback preserved |
| `learnflex` | `https://learn-flex-yw72.vercel.app/HomePage` | — | — | — | Skipped (`login/lock gate`, `stdev 30.38`) |
| `api-traffic-optimizer` | `DISHANT4714Y/API_TRAFFIC_OPTIMIZER` | — | — | — | Skipped (not owned by `meetkapadia1710-tech`) |
| `wanderstay` + 7 concepts | — | — | — | — | Skipped (no `liveUrl` and no `repoUrl`) |

### 2. Photo Focus, Deduplication, Caching & OpenGraph Upgrades
- **Home & Catalog Cards**: Unobstructed border-to-edge photos (`aspect-ratio: 16 / 9.5`), wider lead showcase (`0.82fr 1.18fr`, `min-height: 390px` desktop), edge-to-edge top bleed on `/projects` cards (`priority` on first catalog card), redundant `.cardShape` icon box removed when a photo exists, and `<MorphingShape>` moved out of photo corners into `.project-meta`. Multi-link projects (`bd-buildcon-bhumi-developers`) render distinct labeled external links (`target="_blank" rel="noopener noreferrer"`).
- **Detail Gallery & Quick Preview**: Single group header per client site (`BD Buildcon LLP · Client project`, `Bhumi Developers · Client project`) replacing 4× repeated captions, uncropped desktop screenshots, paired M3 phone frames, and an enlarged `min(96vw, 1280px)` accessible `<dialog>` lightbox (focus trap, `Escape` return-focus, arrow keys, touch swipe, `aria-live="polite"` counter, reduced motion).
- **Achievement Link Deduplication**: Deduplicated identical URLs between card/modal actions and `documents[]` in `achievement-card.tsx` (Supermemory GitHub submission) and `certificate-modal.tsx` (NVIDIA online verification).
- **OG Images, Immutable Caching & SW**: `portfolio/app/projects/[slug]/opengraph-image.tsx` + `og-image-template.tsx` embed downscaled (`420×264`) project PNG thumbnails via `sharp`; `portfolio/next.config.ts` serves `/projects/:slug/:file*` with `Cache-Control: public, max-age=31536000, immutable`; `portfolio/public/sw.js` adds bounded stale-while-revalidate runtime caching (`portfolio-media-v3`, max 24 entries, `<= 250 KB`, `/offline.html` install precache unchanged).

### 3. Budgets, Automated Checks & Mobile Lighthouse Verification

- **`npm run typecheck`**: 0 errors.
- **`npm run lint`**: 0 errors, 0 warnings.
- **`npm test`**: **102 / 102** passing (`project-media.test.tsx`, `csp.test.tsx`, `service-worker.test.tsx`, `project-detail.test.tsx`, etc.).
- **`npm run shots`**: idempotent pass (`Captured projects: 6, Skipped: 11, Rejected: 0`).
- **`npm run build`**: **50 / 50** routes built cleanly.
- **`npm run test:responsive`**: Passed (exit 0) across `320–1920 px`, Light/Dark modes, Default + all 4 HCT seed presets, 200% zoom, landscape sweep, platform contrast checks, offline PWA SW test, adaptive rail/bar, keyboard/swipe lightbox + open-lightbox axe (`0` violations), dual external links, and first-load media transfer budgets (`/` `272,949 B <= 300 KB`, `/projects` `283,231 B <= 400 KB`).
- **`npm run test:loader`**: Passed (`loader 1×` median drops `2.33% [2.27–6.98%]`, `card 1×` `0.00% [0.00–0.00%]`, `loader 4×` `14.12% [11.90–22.09%]`, `card 4×` `3.45% [0.00–8.47%]`).
- **Mobile Lighthouse (3 fresh runs per route, alternating order, JSON saved under `portfolio/artifacts/mobile/phase53-lighthouse-{1..3}/`)**:

| Route | Performance [range] | Accessibility | CLS | Median LCP [range] | Median TBT [range] | Median max task [range] |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` (Phase 51 baseline: `100`, LCP `1,071 ms`) | **99** `[89–100]` | **100** | **0** | `1,071 [1,068–1,320] ms` | `111 [65–451] ms` | `144 [115–336] ms` |
| `/projects` (Phase 51 baseline: `100`, LCP `1,213 ms`) | **99** `[99–100]` | **100** | **0** | `1,838 [1,759–1,888] ms` | `34 [25–57] ms` | `116 [99–119] ms` |
| `/projects/repograde` | **100** `[100–100]` | **100** | **0** | `1,363 [1,351–1,377] ms` | `33 [29–37] ms` | `131 [129–138] ms` |

## Part C: Six projects checked against their code (30 December 2026)

On the branch `project-facts`, from `main` (`d3c6abe`). ChatGPT compared projects 1 to 6 with their repositories. Every claim was then checked again in the code, in the Git history and on the live sites. New texts for all six: the problem, and mostly a challenge and a fuller role.

| Project | Before | After |
| --- | --- | --- |
| PlayHub | "Razorpay checkout", Razorpay and Vitest in the stack, no live link | None of the two is in the code. Shared split-cost bookings, held slots, Google Wallet passes, the live link, and a note that payments are recorded but not collected |
| BD Buildcon & Bhumi Developers | "Filterable" project gallery, Lucide in the stack | The gallery has no filter. The 3D walkthrough, the brochures and floor plans, Three.js |
| LearnFlex | "Mock tests", no status | Scheduled quizzes. Shipped. Saved sessions and reviews with figures |
| RepoGrade | | Fix previews, scans of a whole account, scan history |
| Hindsight | | Memories added by hand, history of past questions |
| API Traffic Optimizer | | The benchmark is named as that of Prototype V2. Who built what |

Not taken over from ChatGPT:

- **PlayHub, role:** "You built phone-based friend search". 19 of about 380 lines of that page are Meet's. The role stays empty until Meet says what it was.
- **PlayHub, challenge:** the sign-in document does not say what it was said to say.
- **Bhumi Developers, contact page as Meet's work:** 16 of 267 lines.
- **API Traffic Optimizer and LearnFlex without a code link:** both repositories are public, so the links stay.
- **API Traffic Optimizer, cache keys without "response variants":** the code does tell them apart, by `Accept` and `Accept-Language`.
- **Hindsight as a prototype, PlayHub as shipped:** both stay without a status until Meet decides.
