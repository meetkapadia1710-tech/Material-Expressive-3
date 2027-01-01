# Meet Kapadia — Material 3 Expressive Portfolio

[![Live Production](https://img.shields.io/badge/Live%20Demo-meet--material--portfolio.vercel.app-6750A4?style=for-the-badge&logo=vercel&logoColor=white)](https://meet-material-portfolio.vercel.app/)
[![Next.js](<https://img.shields.io/badge/Next.js-16.4%20(Turbopack)-black?style=for-the-badge&logo=next.js>)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8%20Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tests Passing](https://img.shields.io/badge/Tests-204%2F204%20Passing-22c55e?style=for-the-badge)](https://meet-material-portfolio.vercel.app/)
[![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%202.1%20AA-blueviolet?style=for-the-badge)](https://meet-material-portfolio.vercel.app/)

> **Live Deployment:** [https://meet-material-portfolio.vercel.app/](https://meet-material-portfolio.vercel.app/)

A production-grade, editorial developer portfolio and design engineering system built for **Meet Kapadia** (Computer Science undergraduate at IIIT Vadodara). Designed around Google’s **Material 3 Expressive** design philosophy, the site combines mathematical color science (HCT tonal palettes), spring-physics interaction design, tactile sound synthesis, and an accessibility-first architecture.

---

## 🌟 What This Repository Is

This repository contains the complete full-stack codebase for Meet Kapadia's personal website and engineering portfolio, alongside an offline research knowledge base documenting the implementation of Material 3 Expressive on the web.

The project goes beyond typical static portfolios by treating the developer portfolio as a high-fidelity digital product with:

- **Zero CSS framework bloat**: 100% vanilla CSS Modules coupled with semantic Material 3 custom properties and design tokens.
- **HCT Algorithmic Theming**: Real-time color generation using `@material/material-color-utilities` ensuring perceptually uniform contrast in both Light and Dark modes. In the window "Pick a color", visitors choose a preset, any color, or a photo, which is read on their own device and never sent.
- **Strict Ethical Content Layer**: A single source of truth (`portfolio/content/`) with verification flags (`provided` vs `unverified`), ensuring no exaggerated metrics or fabricated achievements.
- **Production Reliability**: 255 automated unit/integration tests (`node --test` / `tsx`), idempotent single-WebP screenshot capture (`npm run shots`), plus Playwright responsive/contrast/lightbox/zoom verification (`test:responsive`) and loader frame-pacing checks (`test:loader`).

---

## 🚀 Key Features & Route Architecture

### 1. Home (`/`)

- **Poster**: The first screen is the name, as large as it fits, on a color. One of Material's forms turns over it, becomes another one every few seconds and changes the color of the letters it covers. A button stops it, and it stands still for visitors who want less motion. Below it stand the introduction and an optional banner for the project that sets `currentlyBuilding`.
- **Widgets**: A running clock, availability, CGPA, LeetCode, GitHub and the projects, each as a colorful form. All but the clock lead to more. Every number comes from the content files or from the data that Achievements shows.
- **Featured Showcase**: A Material 3 carousel with the eight selected projects. One is a large poster, the next ones are strips of color with their names. A strip opens into a poster, and a poster into its case study.
- **Curated Toolkits**: Instant preview of core programming languages, database architectures, and systems fundamentals.

### 2. Projects Catalog & Case Studies (`/projects` & `/projects/[slug]`)

- **Catalog Exploration**: Complete directory of 21 engineering projects grouped into _Featured_ (the same eight as on Home), _More Projects_, and _Explorations & Ideas_ (prototypes as tiles, concepts as shapes).
- **Custom M3 Select Controls**: Custom floating surface dropdowns with 20px corner radii, spring-rotating chevrons, and full WAI-ARIA 1.2 listbox keyboard accessibility.
- **Multi-Filter Intersection**: Simultaneous filtering across five categories and development statuses (_Shipped_, _In Progress_, _Concept_, _Prototype_).
- **Static Case Studies (SSG)**: 16 statically generated detail routes (`/projects/[slug]`) featuring responsive desktop/mobile screenshot frames, an accessible keyboard/swipe lightbox, multi-link support, and the story of the project in large panels: the problem, the role, what was hard, and the tools.
- **Floating Toolbar on Phones**: Screenshots, share, next project and the live site (or the code) within reach of the thumb. It takes the place of the bottom navigation there.
- **Dynamic OpenGraph Cards**: Automated social sharing image generation with embedded project thumbnails via `next/og` and `sharp` for every project slug.

### 3. Digital Resume (`/resume`)

- **Two looks, one text**: Tiles of color on the screen, black on white on paper and in the PDF.
- **Dual Format Presentation**: Human-readable digital resume with **Download PDF**, **Print** and **Copy text**, all made from the same content.
- **Tactile Audio & Optional Haptics**: Subtle Web Audio API feedback alongside an optional, default-off **Haptic feedback** switch (`navigator.vibrate`, persisted in `localStorage`) in the More sheet, Shortcuts Settings, and Command Palette.

### 4. Interactive Contact Experience (`/contact`)

- **🟢 Real-Time IST Availability Badge**:
  - Live ticking Indian Standard Time clock (`Asia/Kolkata` • UTC+5:30) with tabular numerals to eliminate layout shift.
  - Context-aware daytime/nighttime availability indicator (_Active hours_ vs _Resting hours_).
  - Prominent availability signal: `Open to SDE & Full-Stack Internships (2026–2027)`.
- **One Sentence Instead of a Form**: "Hi Meet, I'm … Let's talk about … Write back to …". The blanks grow with their words, and the words get smaller before they would need another line.
- **💼 Inquiry Topics**:
  - Topics for internships, collaboration, tech chats, and feedback on RepoGrade and MeetOS.
  - One tap fills in the sentence, sets the subject of the message and tailors its hint. The page takes the color and the form of the topic.
  - URL query parameter pre-fill support (`/contact?topic=internship` or `/contact?project=repograde`).
- **✉️ Direct Web Form Delivery**:
  - Seamless browser form submission powered by **Web3Forms** with invisible bot suppression honeypot (`botcheck`).
  - The large form that sends becomes the loading indicator, then the confirmation. Success shows only after the server confirms.
  - Built-in graceful fallback to local desktop email clients (`mailto:`) if connectivity fails.

### 5. About & Background (`/about`)

- **A desk in 3D**: on computers and phones with a graphics card, the form at the top grows into a desk to turn and look at (`three`). Books, briefcase, screen, camera and plant each lead to a part of the page. It loads after the page, and everyone else keeps the flat form.
- Large tiles of color with Material's shapes, covering engineering coursework at IIIT Vadodara (CGPA 8.5), corporate web development internship experience (`Bharuch`, links to `bdbuildcon.com` and `bhumidevelopers.co.in`), and campus club memberships (`9bit Technical Community`, `Dot Design Club`, `Obscura Photography Club`).

### 6. Skills Matrix (`/skills`)

- Data-driven skills breakdown separating verified production experience (_Hands-on_) from continuous learning topics and academic computer science fundamentals.
- A wall of shapes: every skill has one of the 35 forms from Material's library, redrawn for this site. A skill that was used in a project unfolds into the list of its projects.

### 7. Achievements & Competitive Programming (`/achievements`)

- Verified competitive programming metrics (LeetCode, CodeChef 1462 rating, GeeksforGeeks), hackathon builds, and technical certifications.
- The LeetCode numbers stand in Material's forms, each as large as what was solved at its level.

### 8. Global Command Palette (`⌘K` / `Ctrl+K`)

- A window titled "Where to?": the six pages as forms, the projects in their own colors, and the best match as one large tile. Arrow keys follow the screen.
- Keyboard-driven command center supporting fuzzy search across all pages, project case studies, external social profiles, and instant theme toggling.

---

## 🛠️ Technology Stack

| Layer             | Technology                                        | Purpose                                                                                                               |
| :---------------- | :------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------- |
| **Framework**     | [Next.js 16.4.3](https://nextjs.org/) (Turbopack) | App Router, SSG static pre-rendering, Server Functions & Edge API routes                                              |
| **Language**      | [TypeScript 5.8](https://www.typescriptlang.org/) | Strict end-to-end type safety                                                                                         |
| **Design System** | Google Material 3 Expressive                      | Custom design tokens, spring timing functions, and asymmetric containers                                              |
| **Color Engine**  | `@material/material-color-utilities`              | Perceptually uniform HCT (Hue-Chroma-Tone) tonal palettes                                                             |
| **Typography**    | Google Sans Flex (round) & DM Sans                | Self-hosted variable typography (zero external CDN network requests)                                                  |
| **Forms & Email** | [Web3Forms](https://web3forms.com/)               | Direct browser web forms with server-side proxy fallback                                                              |
| **Audio**         | HTML5 Web Audio API                               | Synthesized tactile micro-interaction sounds (no heavy audio assets)                                                  |
| **Testing**       | Node.js Test Runner + `tsx` + Playwright          | 255 automated unit/integration tests, screenshot capture, full viewport/axe/contrast/lightbox suite, and loader guard |
| **Deployment**    | [Vercel](https://vercel.com/)                     | Edge network hosting, continuous integration, and global CDN caching                                                  |

---

## 📂 Repository Directory Layout

```text
├── portfolio/                       # Next.js App Router application
│   ├── app/                         # Pages, layouts, metadata & API endpoints
│   │   ├── api/contact/             # Contact proxy & Web3Forms configuration route
│   │   ├── projects/[slug]/         # Static project case studies & OG image generators
│   │   ├── resume/                  # ATS-friendly digital resume
│   │   ├── globals.css              # M3 Expressive design tokens, colors & typography
│   │   └── layout.tsx               # Root layout with skip-links, navbar & footer
│   ├── components/                  # Reusable UI component library
│   │   ├── contact/                 # Contact page: form, links and availability
│   │   ├── motion/                  # MorphingShape runtime, spring engine, and touch ripple layer
│   │   ├── ui/                      # MaterialSelect, HighlightText, ScrollFade, CommandPalette
│   │   └── shell/                   # Navigation, BottomBar/Rail, FilterSheet, ThemeSelector, Audio/Haptics
│   ├── content/                     # Single source of truth typed content layer
│   │   ├── profile.ts               # Bio, education, contact info & timeline milestones
│   │   ├── projects.ts              # 20 detailed project schemas and case studies
│   │   ├── skills.ts                # Structured skill categories and study groups
│   │   ├── achievements.ts          # Competitive metrics, hackathons, and certifications
│   │   └── links.ts                 # External profiles with verification flags
│   ├── lib/                         # Pure helper utilities
│   │   ├── clipboard.ts             # Synchronous fast-path clipboard copy
│   │   ├── sound-engine.ts          # Web Audio API sound synthesis & rate-limited haptic patterns
│   │   ├── shapes/                  # Polygon shape generators and shared spring driver
│   │   ├── project-catalog.ts       # Multi-criteria project filtering logic
│   │   └── theme-tokens.ts          # HCT color palette mathematics
│   └── tests/                       # 255 unit tests + Playwright responsive/lightbox/loader suites
├── knowledge-base/                  # Material 3 Expressive research documentation
└── README.md                        # Root repository guide
```

---

## 💻 Local Development Setup

### Prerequisites

- **Node.js**: `v20.9.0` or higher (tested on Node.js `v24.22.1`)
- **npm**: `v10.0.0` or higher

### Installation & Run

1. **Clone the repository:**

   ```bash
   git clone https://github.com/meetkapadia1710-tech/Material-Expressive.git
   cd Material-Expressive/portfolio
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure Environment Variables (Optional for Web Forms):**
   Create a `.env.local` file inside the `portfolio/` directory:

   ```env
   # Server-only Web3Forms access key
   WEB3FORMS_ACCESS_KEY=your_access_key_here
   ```

   Web3Forms requires a paid plan and an allowlisted server IP for server-side delivery. Without working delivery configuration, the form keeps the draft and offers an explicit email app action.

4. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing & Verification

The codebase includes an extensive automated test harness to ensure strict adherence to accessibility, token contrast ratios, and content accuracy.

```bash
# Run lint and TypeScript strict typecheck
npm run lint --prefix portfolio
npm run typecheck --prefix portfolio

# Run all 255 unit and integration tests
npm test --prefix portfolio

# Capture single-WebP desktop/mobile project screenshots from live URLs/repos
npm run shots --prefix portfolio

# Verify production build and SSG page generation
npm run build --prefix portfolio

# Run full Playwright responsive, 200% zoom, axe, lightbox, and platform-contrast suite
npm run test:responsive --prefix portfolio

# Run standalone loader & card frame-pacing regression guard
npm run test:loader --prefix portfolio
```

CI (`.github/workflows/responsive.yml`) runs `lint`, `typecheck`, `npm test`, `npm audit --audit-level=high`, `npm run build`, `npm run test:responsive`, and `npm run test:loader`.

---

## 🔒 Security & Privacy

- **Strict Git Exclusions**: All local environment files (`.env*`) are explicitly ignored in `.gitignore` to prevent credential exposure.
- **Client-Safe Form Keys**: Web3Forms access keys are safe for public web forms; no secret backend credentials or private tokens are packaged into client bundles.
- **Spam Protection**: The contact form implements zero-JS honeypot trapping to silently drop automated bots.

---

## 📄 License & Contact

Developed by **Meet Kapadia** in Gujarat, India.

- **Portfolio**: [https://meet-material-portfolio.vercel.app/](https://meet-material-portfolio.vercel.app/)
- **Email**: [meetkapadia1710@gmail.com](mailto:meetkapadia1710@gmail.com)
- **GitHub**: [@meetkapadia1710-tech](https://github.com/meetkapadia1710-tech)
- **LinkedIn**: [Meet Kapadia](https://www.linkedin.com/in/meet-kapadia17/)

This project is open-source under the [MIT License](LICENSE). The icons are Google's [Material Symbols](https://github.com/google/material-design-icons), under the Apache License 2.0.
