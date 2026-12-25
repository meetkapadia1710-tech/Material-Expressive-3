# Meet Kapadia · Material 3 Expressive Portfolio

[![Live Production](https://img.shields.io/badge/Live%20Demo-meet--material--portfolio.vercel.app-6750A4?style=for-the-badge&logo=vercel&logoColor=white)](https://meet-material-portfolio.vercel.app/)
[![Next.js](<https://img.shields.io/badge/Next.js-16.4%20(Turbopack)-black?style=for-the-badge&logo=next.js>)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9%20Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tests Passing](https://img.shields.io/badge/Tests-204%2F204%20Passing-22c55e?style=for-the-badge)](https://meet-material-portfolio.vercel.app/)

> **Live Deployment:** [https://meet-material-portfolio.vercel.app/](https://meet-material-portfolio.vercel.app/)

A production Next.js App Router + TypeScript developer portfolio designed around Google’s **Material 3 Expressive** visual design language, HCT (Hue-Chroma-Tone) tonal palette science, tactile sound engineering, and strict data accuracy.

---

## 🚀 Quickstart

Requires Node.js 20.9 or later (developed with Node.js 24) and npm.

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Verification & Build:

```powershell
npm run lint            # ESLint checks
npm test                # Run 204 automated unit, integration, media, and contrast tests
npm run typecheck       # Strict TypeScript validation
npm run shots           # Capture idempotent AVIF/WebP project screenshots from live URLs/repos
npm run colors          # Make the color scheme of each project from its accentSeed in content/projects.ts
npm run build           # Compile Next.js production build and SSG static pages
npm run test:responsive # Full viewport, orientation, 200% zoom, axe, media budget & contrast matrix
npm run test:loader     # Standalone loader & card frame-pacing regression guard
npm start               # Preview production build locally
```

## 📦 What This Application Includes

- **Home (`/`)**: A poster with the name and a moving form, widgets with a running clock and the key numbers, a carousel of the eight selected projects, and a skills overview (supports an optional `currentlyBuilding` banner when flagged in content).
- **Projects Catalog (`/projects`)**: Catalog of 21 projects in five categories; ideas with only a name are listed without a page, with multi-criteria category and status filter intersection, real project thumbnails, dual client links where applicable, and custom Material 3 floating dropdown surfaces (`MaterialSelect`).
- **Static Case Studies (`/projects/[slug]`)**: 11 pre-rendered project pages with paired desktop/mobile device frames, accessible image lightbox, case-study details, and thumbnail-enhanced OpenGraph image cards.
- **About (`/about`)**: Verified chronological education at IIIT Vadodara (CGPA 8.5), corporate web development internship, and campus club memberships (`Gujarat, India`).
- **Skills Matrix (`/skills`)**: Data-driven skills categorization cleanly differentiating hands-on tools (including `Go` at basic to intermediate level) from continuous learning and CS fundamentals.
- **Achievements (`/achievements`)**: Verified competitive programming metrics (LeetCode, CodeChef, GeeksforGeeks), hackathon builds, and certifications.
- **Digital Resume (`/resume`)**: Digital resume with a PDF download, a print layout and a plain-text copy, all made from the same content.
- **Contact (`/contact`)**:
  - 🟢 **Live Local Clock & Availability**: Real-time Indian Standard Time clock (`Asia/Kolkata` • UTC+5:30) with active daytime/nighttime indicators and internship availability beacon.
  - 💼 **Topic Chips**: Suggestions (`SDE / Internship`, `Project Collaboration`, `Tech Chat`, `Feedback on RepoGrade`) that fill in the subject, with URL pre-filling (`/contact?topic=internship`).
  - ✉️ **Web Forms Delivery**: Client-side form submission to **Web3Forms** with honeypot bot suppression, a loading indicator in the button, and graceful email fallback.
- **Command Palette (`⌘K` / `Ctrl+K`)**: Global spotlight modal for fast fuzzy navigation across all pages and actions.
- **HCT Color Engine & Themes**: Perceptually uniform contrast palettes supporting Default, Light, Dark, and dynamic seed colors with checked WCAG AA contrast.
- **Tactile Audio & Optional Haptics**: Synthesized Web Audio API interaction sounds alongside a default-off **Haptic feedback** switch (`navigator.vibrate`, `localStorage`-persisted, rate-limited 5–10 ms patterns, off under reduced motion) synced across the More sheet, Shortcuts Settings, and Command Palette.
- **Responsive Navigation & Touch Polish**: Adaptive mobile bottom bar (`<600 px`), leading navigation rail (`600–839 px`), native drag-dismissible filter sheets (`Filters` on Projects/Skills), shared `ScrollFade` horizontal scroll cues, and delegated Material touch ripples with shape-scale corner morphs.

---

## 🗂️ Project Structure

```text
app/                         Next.js App Router pages, layouts, and API routes
  page.tsx                   Home entry point
  projects/page.tsx          Projects catalog with custom M3 filter dropdowns
  projects/[slug]/page.tsx   Statically generated SSG project case study
  about/page.tsx             About page using verified biography and facts
  skills/page.tsx            Data-driven skill categories and study groups
  achievements/page.tsx      Achievements, coding profiles and certifications
  resume/page.tsx            ATS-friendly digital resume viewer
  contact/page.tsx           Contact route with live IST clock & Web3Forms
  api/contact/route.ts       Server-side contact submission and availability
  globals.css                Shared Material 3 tokens, colors & typography
components/                  Reusable UI components
  contact/                   Contact page: form, links and availability
  motion/                    MorphingShape runtime, spring animations, and touch ripple layer
  ui/                        MaterialSelect, HighlightText, ScrollFade, CommandPalette
  shell/                     Navigation, BottomBar, FilterSheet, MoreSheet, ThemeSelector, Audio/Haptics
content/                     Single source of truth typed content layer
lib/                         Pure utilities (sound/haptics, clipboard, project filtering, HCT tokens, spring driver)
tests/                       204 unit tests + Playwright responsive/contrast/lightbox and loader suites
```

---

## 📝 Content Architecture & Policies

All content is managed through typed TypeScript modules in `content/`:

| File                      | Manages                                                                               |
| :------------------------ | :------------------------------------------------------------------------------------ |
| `content/profile.ts`      | Identity, bio, education, location, campus groups, CTAs, navigation, metadata         |
| `content/links.ts`        | Verified social URLs, email, and verification flags                                   |
| `content/projects.ts`     | 20 project definitions, technical stacks, challenges, lessons, and case study copy    |
| `content/skills.ts`       | Canonical skills divided by practice classification (_hands-on_, _learning_, _study_) |
| `content/achievements.ts` | Internship experience, hackathon results, coding metrics, and certifications          |

### Ethical Content Policies:

- Unknown values explicitly use `null` and are gracefully omitted from UI cards rather than displaying fabricated claims or dead links.
- A `provided` or `confirmed by owner` verification flag denotes supplied facts; unverified items are kept out of production listings.
- GitHub contribution data and GeeksforGeeks metrics are fetched from public profile HTML; LeetCode and GitHub repository data use APIs, while CodeChef uses a dated manual snapshot.
- `npm run shots -- --report` prints the tracked capture status without starting a browser or editing files. Project screenshots under `public/projects/` are captured with `npm run shots` (`scripts/capture-project-shots.mjs`), skipping login/lock gates and third-party repositories unless captured assets are supplied in `content/projects.ts`.

---

## 🔑 Environment Variables

For web form submissions on `/contact`, create `.env.local`:

```env
# Server-only Web3Forms access key
WEB3FORMS_ACCESS_KEY=your_key_here
```

Remove any legacy `NEXT_PUBLIC_WEB3FORMS_KEY` deployment setting. The browser submits to `/api/contact`. Web3Forms requires a paid subscription and a provider-allowlisted server IP for server-side delivery. The form retains the draft and offers explicit email recovery when delivery is unavailable. [Web3Forms troubleshooting](https://docs.web3forms.com/getting-started/troubleshooting)

## 📄 License

MIT © [Meet Kapadia](https://meet-material-portfolio.vercel.app/)
