# Phase 50 mobile log

## Phase 51 follow-up

### Section navigation and touch continuation

Skills and Achievements now share the existing section observer, hash handling, sliding pill and keyboard navigation. The Skills row derives destinations from the visible categories, appears below the compact filters, and uses the currently selected section for `aria-current`. Both compact rows scroll the selected chip into view, fade their edges, use proximity snapping, and hide the native scrollbar. Other existing horizontal regions for heatmaps, code and tabs now keep horizontal scroll local and hide native scrollbars. The edge-fade treatment was verified for the section rows. The heatmap retains its existing text hint.

Primary mobile destinations have filled active icons, including the optimistic state on pointer-down. The shared coarse-pointer controls add a native pressed state layer, preserve the existing 0.97 scale behavior, and rely on native cancellation during a scroll. The layer applies to the covered buttons, selection chips, tabs, destination links and project title links. A sitewide ripple and per-surface corner morph remain open.

The production build, lint, 92 unit tests and responsive suite passed. The touch check verifies the Skills active section and hidden scrollbar after tapping Databases, and verifies the destination icon switches to filled on pointer-down before navigation. Changed implementation files for this pass are the shared section controller in `portfolio/components/achievements/achievements-scroll-nav.tsx`, `portfolio/components/skills/skills-interactive-view.tsx`, `portfolio/components/icon.tsx`, `portfolio/components/shell/mobile-bottom-bar.tsx`, `portfolio/app/globals.css`, and `portfolio/styles/pointer.css`.

#### Renderer task diagnosis

Screen capture was disabled. Chromium traced a fresh 390 × 820 touch context for each navigation, alternating 1× and 4× CPU order for seven runs per page and rate. The sample window covers the first 2.5 seconds. Ranges show the longest renderer task above 50 ms on each visit.

| Page         |   1× median [range] |      4× median [range] | Layout in the worst 4× task   |
| ------------ | ------------------: | ---------------------: | ----------------------------- |
| Home         | 54.9 [53.1–64.0] ms | 369.2 [231.9–523.2] ms | 409.3 ms, 391 dirty objects   |
| Projects     | No task above 50 ms | 254.9 [202.6–372.0] ms | 308.1 ms, 945 dirty objects   |
| Achievements | No task above 50 ms | 293.1 [216.0–545.6] ms | 422.1 ms, 1,039 dirty objects |

All 21 throttled runs exceeded 100 ms. Initial document layout and style work dominate the worst tasks. The trace did not attribute those layout spans to individual components or show chart parsing as the largest child span. This is the baseline series for the containment trial below. The raw worst traces and per-run spans are in `portfolio/artifacts/mobile/phase51-tasks`.

#### Compact containment trial

Each variant used seven fresh runs per route and CPU rate with screenshots off. CPU order alternated within each build. The baseline and trial ran as separate series. The Home control and overlapping ranges show run-to-run variation.

| Page         | 1× trial median [range] | 4× baseline median [range] | 4× trial median [range] | Decision          |
| ------------ | ----------------------: | -------------------------: | ----------------------: | ----------------- |
| Home         |     59.3 [54.6–69.5] ms |     369.2 [231.9–523.2] ms |  371.6 [315.8–454.5] ms | Unchanged control |
| Projects     |     No task above 50 ms |     254.9 [202.6–372.0] ms |  224.1 [157.8–263.3] ms | Retained          |
| Achievements |     No task above 50 ms |     293.1 [216.0–545.6] ms |  259.3 [217.2–292.8] ms | Reverted          |

The Projects trial adds containment below Featured on compact unfiltered visits and reserves intrinsic size from measured 320, 390 and 599 px section heights. Browsers must support both containment and the clipping allowance. The allowance reuses the 64 px interaction headroom. Filtered catalogs use their natural height. A Chromium bounding-box probe passed 24 focus and hover cases on the first and last cards of both contained sections at 320, 390 and 599 px. No non-input layout shift was emitted in the 2.5-second trace window. The worst Projects trial task was script evaluation (258.6 ms), and the 100 ms target remains unmet.

Mobile Lighthouse recorded Performance 100 across all nine trial runs and CLS 0 in each run. Home and Projects scored Accessibility 100 throughout. Achievements scored 97, 100 and 97. Both failures named the LeetCode difficulty label with a 1.34:1 contrast measurement. Containment was reverted on Achievements because the variant did not consistently pass the accessibility check. The other Phase 51 Achievements changes were preserved.

Evidence is under `portfolio/artifacts/mobile/phase51-tasks-containment`, `phase51-containment-lighthouse-1` through `phase51-containment-lighthouse-3`, and `phase51-containment-focus.json`. The retained candidate changes `portfolio/components/projects/project-catalog.module.css` and `portfolio/components/projects/project-catalog.tsx`.

#### Navigation browser probe

At 390 px, matching Playwright WebKit reported native view-transition support and forward intent on the Home-to-Projects tap. Chromium reported the same at 360 and 390 px. Forced Chromium fallback on the same transition captured directional transforms in 25 of 35 samples. The probe did not establish native animation playback on an iPhone or measure input-to-paint. Captures and computed samples are under `portfolio/artifacts/mobile/phase51-section-evidence`.

#### Final automated verification

The production build, lint, typecheck and all 92 unit tests passed. After the Achievements revert, the production responsive suite passed 602 measurements including interactions, all 24 unsuppressed loader viewport and theme combinations, and 18 axe runs with zero violations. The separate short-viewport touch sweep passed 486 route and viewport combinations at 320, 360, 390, 412, 430, 599, 600, 768 and 1024 px in both themes and all three palettes. It uses synthetic short heights and does not reproduce real phone browser chrome. The supplemental 412, 600 and 1024 px portrait-touch pass also passed across all palettes and themes. The suite writes measurements to `portfolio/artifacts/mobile/phase51-final`, `portfolio/artifacts/mobile/phase51-landscape` and `portfolio/artifacts/mobile/phase51-portrait-boundaries`.

After the revert, three fresh mobile Lighthouse runs per page all scored 100 for Performance and Accessibility. All nine recorded CLS 0. Lighthouse's longest task still exceeded the 100 ms threshold on every route.

| Route        |     Median LCP [range] | Median TBT [range] | Median longest Lighthouse task [range] |
| ------------ | ---------------------: | -----------------: | -------------------------------------: |
| Home         | 1,071 [1,068–1,074] ms |      65 [56–81] ms |                       131 [124–138] ms |
| Projects     | 1,213 [1,212–1,213] ms |      46 [43–83] ms |                       123 [121–126] ms |
| Achievements | 1,214 [1,211–1,216] ms |      46 [40–55] ms |                       126 [106–173] ms |

These are separate Lighthouse samples from the previous series. The 4× renderer traces above use a different measurement method. Final JSON reports are in `portfolio/artifacts/mobile/phase51-containment-lighthouse-final-1` through `phase51-containment-lighthouse-final-3`.

A 390 px Chromium CDP screencast on the final build observed the optimistic bottom-tab state at the first positive animation-frame callback, 9.1 ms after pointer-down. This measures browser state, not physical display latency. The capture contains 41 tab frames and 15 Skills sheet frames. The RepoGrade press delivered one screencast frame, which cannot verify a continuous press animation. The catalog title uses a data attribute rather than Home's title class and now matches the shared press styles. The production build and touch smoke passed after that selector change. Evidence is in `portfolio/artifacts/mobile/phase51-touch-frames`.

### Adaptive navigation continuation

The persistent destination control is a bottom bar below 600 px, a leading rail from 600 through 839 px, and hands navigation back to the header at 840 px. The rail reuses the same links, selection pill and More sheet. The content column reserves its width and the leading safe area. In short compact windows the bottom bar uses a smaller height while links keep 48 px targets. Skills and Achievements release sticky section UI below 480 px tall. The responsive guard covers the 600, 768, 839 and 840 px boundaries, navigation by tap and 599 × 360 bottom-bar sizing.

The production build, responsive suite and final touch smoke passed. The smoke test exercised the More dialog and destination navigation on the rail. At 600 px nine tested routes had no document-level horizontal overflow. Chromium comparison captures are in `portfolio/artifacts/mobile/phase51-rail-visual`. Physical landscape behavior remains unverified.

Projects already had the compact filter behavior. Phase 51 moves its native dialog, scroll pane, shared filter chip treatment, actions, and drag handling into `portfolio/components/shell/filter-sheet.tsx` and shared rules in `portfolio/app/globals.css`. Skills now uses that component with the existing category, competency, search and URL logic. The existing medium and expanded Skills controls remain in place. The compact page exposes buttons to remove individual filters and preserves the live result summary.

The responsive interaction fixture now exercises category selection through the Skills sheet and dispatches a touch scroll that begins on a project title, followed by a separate tap that opens the project. Existing Projects swipe-dismissal coverage uses the shared drag handle.

The CSS inventory found 139 hover rules and seven without both fine-pointer and hover conditions. The three reduced-motion hero overrides now require a fine pointer for hover while retaining keyboard focus behavior. The live-status card drops two coarse-pointer hover resets and one compact hover override. Pointer-card stacking applies independently for keyboard focus and fine-pointer hover. The final inventory identifies 136 hover rules with zero missing those media guards. Scoped controls use native `:active` on touch and preserve the browser's cancellation behavior. See `portfolio/artifacts/mobile/phase51-hover-inventory.json`.

Chromium touch emulation at 360 and 390 px observed one native transition for each bottom-bar tap from Home to Projects and back, with `forward` then `backward` direction. This verifies the existing path in Chromium. The later browser probe below covers Chromium fallback and desktop WebKit touch emulation. At both widths the Skills sheet showed six results for Databases, the page showed six skills, and the URL contained `category=databases`. Screenshots and the interaction observations are under `portfolio/artifacts/mobile/phase51-evidence`, with the Phase 50 counterparts under `phase50-audit-after`.

Production build, lint, typecheck, 92 unit tests, loader behavior and the final responsive suite passed. The 390 px touch smoke passed swipe dismissal, scroll without navigation and a separate plain tap that opened the project. The responsive suite includes axe runs. The touch tests confirm state changes but do not establish a 50 ms input-to-paint time.

| Mobile Lighthouse, three runs | Median Performance [range] | Accessibility | CLS | Median longest reported task [range] |
| ----------------------------- | -------------------------: | ------------: | --: | -----------------------------------: |
| Home                          |               100 [91–100] |           100 |   0 |                     125 ms [122–132] |
| Projects                      |              100 [100–100] |           100 |   0 |                     127 ms [109–143] |
| Achievements                  |                90 [83–100] |           100 |   0 |                     168 ms [161–170] |

The prior single-run performance scores were 90, 100 and 100. These samples do not establish a matched performance trend. All three pages still exceeded 100 ms in Lighthouse's long-task audit. The full orientation matrix, frame strips, edge fades on remaining scrollers, and a sitewide ripple and corner morph remain open. Physical iPhone, iOS Safari, Android and foldables were not tested. No design decision is required for the changes verified here.

## Baseline findings

The existing production audit uses Chromium touch emulation. Phase 38 already provides a compact bottom bar, a More sheet, a Projects filter dialog, safe-area tokens and responsive tests. Phase 50 baseline captures and geometry belong in `portfolio/artifacts/mobile/phase50-before`.

- Home actions use a wrapping flex row, with only the first action spanning the row. The two secondary actions have different icon layouts. See `portfolio/styles/home.css` and `portfolio/components/home/home-page.tsx`.
- The Home design demo specifies `var(--font-headline, sans-serif)` and an independent size and weight. The missing custom property resolves to the generic sans-serif family. See `portfolio/app/globals.css` and `portfolio/components/ui/svg-mask-effect.tsx`.
- The mobile navigation renders its pill only for the committed pathname and starts a scale animation on each new pill. Pointer down only plays sound. See `portfolio/components/shell/mobile-bottom-bar.tsx` and its CSS module.
- Projects already syncs category, status and search to the URL. The existing compact sheet uses select fields, and the page also renders quick chips and group jump links. See `portfolio/components/projects/project-catalog.tsx`.

The baseline recorded 108 geometry cases across nine routes, including the 844 px landscape fixture and the 200% zoom checks. It saved full-page captures at 360 and 390 px. The detail route in that first series was RepoGrade.

## Changes and trade-offs

- Compact Home now wraps label chips with a consistent gap and height. The primary action spans both columns. The secondary actions and social links use equal-width rows and at least 48 px height. The mask demo uses `--type-body-large` and the theme's surface text roles. Fine pointers retain the mask reveal. Touch devices show its existing copy without rendering or tracking the pointer-driven reveal.
- Projects keeps the existing state and URL sync. Compact screens show wrapping filter chips inside the native dialog, a live result count, a clear action, removable active filters and a single disclosure for section jumps. The first production test exposed chip and footer overlap at 390 × 420. The corrected sheet scrolls its chip list inside its own pane, leaving the action row outside it. The sheet supports a scrim click and drag-handle dismissal. The existing medium and expanded filter fields remain available.
- The bottom bar highlights the pressed destination before navigation commits. It uses a shared layout pill with the project motion tokens and retains `aria-current` on the committed page. Pointer cancellation and a timeout clear the preview. A repeated tap on the active destination scrolls to the top. Primary bottom links use the route transition runtime and its scroll store. Touch stays native elsewhere. [Material 3 adaptive navigation](https://m3.material.io/foundations/desktop/components)

Source changes are in `portfolio/styles/home.css`, `portfolio/app/globals.css`, `portfolio/components/ui/svg-mask-effect.tsx`, `portfolio/components/projects/project-catalog.tsx`, its CSS module, `portfolio/components/shell/mobile-bottom-bar.tsx`, its CSS module, `portfolio/components/motion/motion-runtime.tsx` and `portfolio/tests/responsive.mjs`.

## Remaining Phase 50 coverage

The Skills filter sheet, section-indicator migration, medium rail, filled-icon variants, sitewide touch state layers and systematic hover conversion are still open. The full orientation and palette cross-product, frame strips, 50 ms input latency measurement, touch scroll-to-card cancellation assertion, and mobile Safari, physical phone and foldable checks are unverified. The requested all-page touch and component sweep remains open. Optional haptics are outside the implemented changes.

## Production verification

- Build, lint, typecheck, 92 unit tests, and loader behavior passed. The full responsive suite passed with 602 geometry captures, 18 axe results with zero violations, and checks for the optimistic tab before route commit, filter selection and live count, swipe dismissal, and simulated keyboard reflow. See `portfolio/artifacts/mobile/phase50-final`.
- The follow-up touch audit passed 138 cases across 24 routes. It captured all 16 generated project detail routes at 360 and 390 px, and included the existing 844 px landscape and 200% zoom checks. The baseline has side-by-side matches for nine routes. See `phase50-before`, `phase50-audit-after`, and the Home and Projects comparison crops in `portfolio/artifacts/mobile`.
- One mobile Lighthouse run per route scored Home **90 / 100**, Projects **100 / 100**, and Achievements **100 / 100** for Performance / Accessibility, with CLS 0 on all three. Lighthouse's reported long tasks reached 150, 128, and 235 ms respectively. This series exceeds the 100 ms target and does not establish 4× frame timing or a performance non-regression. See `portfolio/artifacts/mobile/phase50-lighthouse`.

## Phase 52 closure

### Touch ripple, corner morph, haptics and shared `ScrollFade`

- **Unified touch ripple and shape corner morph**: `portfolio/components/motion/touch-effects.ts` and `portfolio/styles/pointer.css` extend the Phase 51 coarse-pointer state layer into one shared delegated Material ripple (`EFFECTS` spring, `transform`/`opacity`/`clip-path`) plus short press corner-radius morph (`SPATIAL` spring via `sampleSpring` in `portfolio/lib/shapes/spring-driver.ts`). Applied across buttons, nav items, chips, icon buttons, document links, `article[data-project-slug]:not(.expandable-dialog)`, `.achievement-card`, `.achievement-entry`, `.certification-card`, and `.coding-profile`. Enforces at most one active ripple node per surface with removal on release/cancel, shows a static state layer under `prefers-reduced-motion: reduce`, leaves fine-pointer hover untouched, and suppresses clicks when touch movement turns into a scroll or exits the target.
- **Optional haptic feedback (default off)**: `portfolio/lib/sound-engine.ts` stores `TACTILE_FEEDBACK_MAP` alongside the sound definitions and exposes `triggerHaptic`/`triggerFeedback` using 5–10 ms rate-limited `navigator.vibrate` pulses on tab switches, toggles, sheet snaps, and successful `copyToClipboard` writes only (never on scroll, hover, load, or typing; disabled under reduced motion; silent no-op where unsupported such as iOS Safari). A synced `52×48` `.m3Switch` control (**Haptic feedback**, persisted in `localStorage`) is rendered next to sound controls in `MoreBottomSheet`, `ShortcutsModal`, and `CommandPalette`.
- **Shared `ScrollFade` utility and scroller audit**: `portfolio/components/ui/scroll-fade.tsx` provides `ScrollFade`, `useScrollFadeRef`, and `observeScrollFade` and now drives every remaining horizontal scroller: section navigation bars (`Achievements`, `Skills`), chip/filter rows (`Projects`, `Skills`), `LeetCodeWidget` segment bar, `GitHubHeatmap` (starts scrolled to the most recent weeks while preserving `#heatmap-scroll-hint`), `ProjectDetail` contents navigation, and `CodeCraftsmanshipShowcase` tabs plus `<pre>` code panes. Each scroller shows dynamic side masks only where overflow exists, hides native scrollbars where guided, sets `overscroll-behavior-x: contain`, preserves headroom and keyboard focus/arrow scrolling, and keeps constant SSR padding so hydration emits zero CLS.

### Emulated touch latency and frame captures

Chromium CDP headless touch emulation at 390 × 820 (browser emulation, not physical hardware; `portfolio/tests/touch-frames-capture.mjs`, `portfolio/artifacts/mobile/phase52-touch-frames/results.json`) measured input-to-first-feedback latency and captured PNG sequences for all five flows:

- **Input latency**: bottom-tab tap median **11.3 ms** (`8.0–14.0 ms`), project card press median **10.6 ms** (`7.6–10.8 ms`) — both under the 50 ms target.
- **Captured sequences**: `loader-start-exit` (90 timestamps), `tab-switch-transition` (34 timestamps), `card-press-ripple` (24 timestamps), `filter-sheet-open-close` (19 timestamps), and `sheet-swipe-close` (15 timestamps).

### Before/after 7-run traces and mobile Lighthouse

Fresh Chromium 390 × 820 touch traces (7 runs per route and rate, alternating 1×/4× CPU, screenshots off) comparing the Phase 51 post-fix baseline (`phase51-tasks-final2`) with the final Phase 52 clean build (`phase51-tasks-phase52-clean`):

| Route | CPU | Baseline longest median [range] | Final longest median [range] | Final Layout in long tasks [range] | Max CLS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home (`/`) | 1× | 0.0 [0.0–60.4] ms | 0.0 [0.0–0.0] ms | 0.0 [0.0–0.0] ms | 0 |
| Home (`/`) | 4× | 231.7 [192.4–410.3] ms | 256.4 [231.2–305.5] ms | 229.0 [210.3–276.3] ms | 0 |
| Projects (`/projects`) | 1× | 0.0 [0.0–0.0] ms | 0.0 [0.0–0.0] ms | 0.0 [0.0–0.0] ms | 0 |
| Projects (`/projects`) | 4× | 259.6 [190.8–315.5] ms | 206.3 [193.3–242.0] ms | 73.5 [71.3–118.4] ms | 0 |
| Achievements (`/achievements`) | 1× | 0.0 [0.0–0.0] ms | 0.0 [0.0–0.0] ms | 0.0 [0.0–0.0] ms | 0 |
| Achievements (`/achievements`) | 4× | 219.0 [165.8–279.2] ms | 193.9 [173.3–284.1] ms | 109.8 [96.7–133.5] ms | 0 |

Three mobile Lighthouse runs per main route on the final clean build (`portfolio/artifacts/mobile/phase51-containment-lighthouse-phase52-clean-1` through `3`):

| Route | Performance runs | Accessibility | CLS | LCP runs (ms) | TBT runs (ms) |
| --- | --- | ---: | ---: | --- | --- |
| Home (`/`) | 99, 100, 100 | 100 | 0 | 1073.2, 1067.2, 1074.4 | 133.0, 60.0, 72.0 |
| Projects (`/projects`) | 100, 100, 100 | 100 | 0 | 1211.3, 1212.2, 1210.9 | 29.5, 61.0, 39.5 |
| Achievements (`/achievements`) | 100, 100, 100 | 100 | 0 | 1210.7, 1215.5, 1214.5 | 31.5, 39.0, 44.0 |

### Full responsive, zoom and contrast verification

- `npm run lint`, `npm run typecheck`, `npm test` (**95/95** unit tests including `phase52-interactions.test.tsx`), `npm run test:loader`, and `npm run build` (**50/50** routes) passed with zero errors.
- `npm run test:responsive` exited with code `0` (`6m55s`), recording **1,247** viewport/palette/theme/orientation/zoom checks (`portfolio/artifacts/mobile/verification/measurements.json`) across widths `320, 360, 390, 412, 430, 599, 600, 768, 839, 840, 1024, 1440, 1920` px, landscape widths (`599×323`, `600×324`, `768×415`, `839×430`, `840×430`, `844×430`), Light and Dark themes, Default plus all four seed presets (`#6142AE`, `#006A60`, `#805600`, `#9A405D`), and **200% browser zoom** via MV3 extension (`--headless=new`): **0** document horizontal overflows (`scrollWidth > viewport`), **0** overlaps, **0** targets smaller than 44 px, and **0** clipped controls.
- All **18** axe accessibility checks (`portfolio/artifacts/mobile/verification/axe.json`) passed with zero violations; platform contrast checks passed across both themes and all five palettes; Phase 52 interactive tests passed for ripple creation/single-node limit/cleanup, haptic toggle persistence, `ScrollFade`, migrated spring indicators/morphs, and touch-scroll cancellation without accidental navigation.
- Manual content confirmation and physical iPhone/Android verification are tracked separately in `CONTENT_CHECKLIST.md` and `DEVICE_TEST_SHEET.md`.
