# M3E rules

Every page prompt in the Material 3 Expressive pass follows this file. If a prompt and this file disagree, ask first.

**Official** values come from m3.material.io, Compose Material 3 or Material Web. The sources and dates are in `M3E_LOG.md`. **Our choice** marks everything else. Never present an "our choice" value as official.

## The rules

1. **COLOR.** M3 roles only, each surface paired with its on-color. No hardcoded hex. Platform schemes stay fixed. A project has a color of its own.
2. **TYPE.** M3 type scale. Emphasized styles only for the main heading, key numbers and selected states.
3. **SHAPE.** Shared shape library and corner scale. Mix round and square shapes to create contrast. No sharp tips.
4. **MOTION.** Spatial springs for position, size and shape. Effects springs for color and opacity, with no overshoot. Everything interruptible.
5. **HIERARCHY.** One hero moment per page. Everything else stays calm. If two elements compete, tone one down.
6. **CONTAINMENT.** Group related content in tonal surfaces instead of outlines and dividers. Avoid cards inside cards.
7. **STATES.** Hover (fine pointer only), focus, press, selected, disabled, loading, empty and error.
8. **LAYOUT.** Compact under 600px, medium 600 to 839px, expanded 840px and up. From 600px the rail takes 96px of the window, so a step inside the page comes 96px later than its number for the page alone (`--large` is 1296px). 48px touch targets.
9. **ACCESS.** WCAG AA in both themes and every palette, full keyboard use, reduced motion.
10. **LIMITS.** CLS 0, Accessibility 100, no worse LCP or long tasks. Keep content, routes and data unchanged.
11. **PROOF.** Before and after screenshots at 390, 768 and 1440px, light and dark, Default plus two seeds. Run lint, typecheck, tests, responsive suite and build.

## Use the kit

Never write a second version of anything in this table. If a part cannot do what a page needs, extend the part. When and how to use the moving parts is in `M3E_MOTION.md`.

| Need | Use | Where |
| --- | --- | --- |
| Button | `.button` with `button-primary`, `button-tonal`, `button-secondary` (outlined), `button-text` or `button-dark`. Add `m3-state` and an official size: `button--small`, `--medium` or `--large`. `disabled` has its own look | `portfolio/app/globals.css`, `portfolio/styles/kit.css` |
| Icon button, including every close and clear button | `<IconButton>`, `standard`, `tonal`, `filled` or `outlined`; `size="medium"` beside medium buttons, `wide` for the one that matters most there, and `square` next to a round button that matters more. `<IconLink>` when it is a link | `portfolio/components/ui/icon-button.tsx` |
| Filter chip | `<FilterChip selected>` | `portfolio/components/ui/filter-chip.tsx` |
| Static label | `m3-tag`, plus `--tertiary` for something to notice such as "Prototype"; `--inset` on a card; `--quiet` near buttons. No outline | `portfolio/styles/kit.css` |
| Switch | `<Switch>` | `portfolio/components/ui/switch.tsx` |
| Dialog | `<Modal>`; `compact="sheet"` or `"fullscreen"` below 600px. Pass `open` to get the closing motion too, `source` from `useDialogSource` to grow from what was pressed (with its `forms` when that is no box), and `accent` for the colors of a project | `portfolio/components/ui/modal.tsx`, `portfolio/lib/grow-from-source.ts` |
| Dialog that unfolds out of a form and folds up into it again | `<FormDialog>`, with the form, its two colors and what stands on it. The skills and the certificates use it | `portfolio/components/ui/form-dialog.tsx` |
| Bottom sheet | `<Modal variant="sheet">` with `<SheetDragHandle>`. How it follows the finger is in `portfolio/lib/sheet-drag.ts` | `portfolio/components/ui/sheet-drag-handle.tsx` |
| Main navigation, in any form | `<DestinationNav>`. Labels and icons come from `destinations.ts`. It marks the page that is shown, from `usePagePath()`, and never reads the address: on the 404 page nothing is marked | `portfolio/components/shell/destination-nav.tsx`, `destinations.ts`, `use-page-path.ts` |
| Navigation indicator that slides and morphs | `slideNavigationIndicator` | `portfolio/lib/shapes/navigation-indicator.ts` |
| Connected button group | `m3-connected` with `m3-connected-item` around each radio | `portfolio/styles/kit.css` |
| Buttons side by side, not connected | `m3-group` on the element that holds them. The neighbors of the pressed one give way | `portfolio/styles/kit.css` |
| List of rows in a dialog or sheet | `m3-list`, `m3-list-title`, `m3-list-item`, `m3-list-text` | `portfolio/styles/kit.css` |
| Tooltip on an icon-only control | `data-tooltip="Name"` on the control. `<TooltipLayer>` in the shell shows it on hover, keyboard focus and a long press. It repeats the name the control already has. In a column of controls add `data-tooltip-beside`, or it covers the next one. Never use `title`, and never say something only there | `portfolio/components/ui/tooltip.tsx` |
| Keyboard key | `m3-key` | `portfolio/styles/kit.css` |
| State layer on any other control | `m3-state` | `portfolio/styles/kit.css` |
| Something that must finish closing before it goes away | `afterExit` | `portfolio/lib/after-exit.ts` |
| Filter sheet | `<FilterSheet>` | `portfolio/components/shell/filter-sheet.tsx` |
| Menu to pick one value | `<MaterialSelect>`: a chip that opens an M3 menu, with arrow keys and type-ahead. It brings its own styles | `portfolio/components/ui/material-select.tsx`, `portfolio/styles/menu.css` |
| Search bar | `<SearchField>` | `portfolio/components/ui/search-field.tsx` |
| The colored panel a page opens with | `<PageHeader>`: title, one line and a form. `<Stage>` when more stands on it. A new page needs a pair of colors of its own | `portfolio/components/ui/page-header.tsx`, `stage.tsx`, `portfolio/styles/stage.css` |
| A list as large tiles of color | `<ColorTile>` in `<ul className="tiles">`, with a form in its corner or `inside`. `tile-lead`, `tile-sub`, `<TileWords>` and `<TileLinks>` are its small lines, words and documents. Five pairs of colors, our choice of pairs from official roles; a sixth goes into the contrast test too. Only for a few entries that stand for themselves: long lists stay calm | `portfolio/components/ui/color-tile.tsx`, `portfolio/styles/tiles.css` |
| Words in large letters that pass by | `<MovingTools rows>`. Always with its button to stop them, hidden from screen readers, and with the same words beside it as a list | `portfolio/components/home/moving-tools.tsx`, `portfolio/lib/tool-rows.ts` |
| A prototype or a concept in the catalog | `<PrototypeTile>` and `<ConceptForm>`. A new project gets its icon in `ideaLook`, and a `shortName` when its name is too long for a form on a phone | `portfolio/components/projects/idea-tiles.tsx`, `portfolio/lib/idea-looks.ts` |
| A blank in a sentence | `Blank`: a real field with its label, as wide as its words, at least 48px high. The words get smaller, down to 16px, before they would need another line | `portfolio/components/contact/contact-form.tsx` |
| A choice that gives the whole panel another look | `<TopicForm>` and `<TopicArt>`. A new topic needs a look in `topicLooks` and its colors for light, dark and seed; the tests ask for all of them | `portfolio/components/contact/contact-topic.tsx`, `portfolio/lib/contact-looks.ts`, `contact-page.module.css` |
| A control that covers the tile around it with `::after` | Also `filter: none` while it is pressed. The filter for pressed buttons makes the button itself the frame of `::after`, and the press is lost | `idea-tiles.module.css`, `learning-roadmap.module.css` |
| Many names that need no box each | `<WordFlow>` | `portfolio/components/ui/color-tile.tsx` |
| Something solid (3D) | Only as an extra in place of a form that is already there: loaded when the page rests, never without a graphics card or while somebody saves data. Colors from the roles of the panel, a text link for everything it leads to, and a button that turns it without a drag. So far only the desk on About | `portfolio/components/about/desk.tsx`, `portfolio/lib/desk-scene.ts`, `desk-solids.ts` |
| The top of a project page, and the panel of the next project at its end | `<ProjectStage>` and `<NextProject>`, inside `<TurningForms as="nav">` | `portfolio/components/projects/project-stage.tsx` |
| The color a page ends in | An entry in `pageEnds`: the pair of colors of the page, a form and the one it turns into. Without an entry the page gets the quiet footer | `portfolio/components/site-footer.tsx`, `page-end.tsx` |
| A name as large as its room | `fitName(name, height)` gives the lines and the size | `portfolio/lib/name-lines.ts` |
| A surface in one of Material's 35 forms | `<MaterialForm>`, with `<FormOutlines>` once on the page, in a server component. `turnInto` and `turnBack` change it into another form, `useTurningForms` does that for all buttons of a list | `portfolio/components/motion/material-form.tsx`, `portfolio/lib/shapes/material-shapes.ts`, `change-form.ts` |
| List of links whose forms turn into another one | `<TurningForms>` around them, `as` something else when it is no list, and `change` on each `<MaterialForm>` | `portfolio/components/motion/turning-forms.tsx` |
| A form that turns into several others, one after the other | `shapesInTurn`: all outlines fit into the same circle and have the same number of points | `portfolio/lib/shapes/material-shapes.ts` |
| Home's first screen | `<Poster>` with `<PosterShape>`. How it works is in `M3E_MOTION.md` | `portfolio/components/home/poster.tsx`, `poster-shape.tsx`, `portfolio/styles/poster.css` |
| The loading screen on Home | `<IntroArt>`. It ends with the first form of `POSTER_FORMS` and has the poster's colors, so it follows when those change | `portfolio/components/motion/intro-art.tsx`, `portfolio/lib/intro-forms.ts`, `portfolio/styles/intro.css`, `introGateScript` in `portfolio/lib/bootstrap-scripts.ts` |
| A number to see at a glance, with a page behind it | A widget: a form in a pair of colors, one number, a word or two and a link | `portfolio/components/home/widgets.tsx`, `portfolio/styles/widgets.css` |
| Carousel | `mountCarousel`, on a row that also scrolls and snaps without it. `<ProjectCarousel>` shows how its parts are marked | `portfolio/lib/carousel.ts`, `portfolio/components/home/project-carousel.tsx`, `portfolio/styles/carousel.css` |
| Floating toolbar with one large button, below 600px | `<ProjectToolbar>`. Whatever has `data-page-toolbar` takes the place of the navigation bar | `portfolio/components/projects/project-toolbar.tsx` |
| Sharing a page | `shareLink`: the phone's own share sheet, or the link is copied | `portfolio/lib/share.ts` |
| Contents of a long page | `<SectionNav variant="row" / "side">`. Ordinary `#` links, scroll-spy and the shared indicator. `progress` adds the line that shows how far the reader is. The page adds the stickiness | `portfolio/components/ui/section-nav.tsx` |
| Screenshot that opens large | `<ProjectPicture>` inside `<ProjectPictures>`. Always give the picture's width and height | `portfolio/components/projects/project-pictures.tsx` |
| Project card that becomes its page | `projectPart(slug, part)` on the panel, shape, picture and title | `portfolio/lib/shared-project.ts` |
| Text field | `<TextField>`, with label, supporting text, error and count. It brings its own styles | `portfolio/components/ui/text-field.tsx`, `portfolio/styles/text-field.css` |
| Waiting, up to about five seconds | `<LoadingIndicator>`. It brings its own styles | `portfolio/components/ui/loading-indicator.tsx`, `portfolio/styles/loading-indicator.css` |
| Nothing to show | `<EmptyState>`, with the way out as buttons. `page` when it is the whole page | `portfolio/components/ui/empty-state.tsx` |
| A project as a poster | `<ProjectPoster>`: the project's color, its name as large as fits, and its picture in its form. Without a picture its icon stands there | `portfolio/components/projects/project-poster.tsx` |
| A name as large as its room | `<ProjectName>` with `low` and `high`, how high it may get in a wide and in a tall place. It never breaks a word | `portfolio/components/projects/project-name.tsx`, `portfolio/lib/name-lines.ts` |
| Choice whose form becomes another one | `<PickedForm>` in the button. `<FormNow>` for a form that has more than two | `portfolio/components/motion/picked-form.tsx` |
| Text whose words get their color while it is read | `<FillingText>`. The stylesheet gives `[data-ahead]` the paler color, at least 3:1 | `portfolio/components/motion/filling-text.tsx` |
| Forms as large as numbers | `formShares`: the areas are to each other as the counts, and the smallest one still holds its number | `portfolio/lib/coding-looks.ts` |
| The window for the colors | The event `portfolio:open-colors` opens it, with the pressed element as `detail`. How a palette looks in it: `paletteLooks` | `portfolio/components/color-control.tsx`, `portfolio/components/color-window.tsx`, `portfolio/lib/palette-looks.ts` |
| What the search finds | `getCommandItems` and `searchCommands`; its form, icon and color in `commandLook` | `portfolio/lib/command-search.ts`, `portfolio/lib/command-looks.ts` |
| Project card surface, picture and link | `.project-card`, `.project-media`, `.project-title-link` | `portfolio/styles/project-card.css` |
| Colors of a project | `data-project-accent={project.slug}` on whatever stands for the project: card, page, row icon. The color comes from its `accentSeed` in `content/projects.ts`; run `npm run colors` after a change | `portfolio/lib/project-colors.ts`, `portfolio/styles/project-colors.css` |
| Project status, shape and icon | `<ProjectStatus>`, `projectShape`, `projectIcon`, `statusIcons` | `portfolio/components/projects/project-status.tsx`, `portfolio/lib/project-identity.ts` |
| Items that travel when a list is filtered | `useItemMotion` with `data-motion-item`, also on the headings between them. Hide items, never remove them | `portfolio/components/motion/use-item-motion.ts` |
| Items that rise in on scroll, once | `data-reveal` on the item, not on its text | `portfolio/lib/scroll-reveal.ts`, `portfolio/styles/motion.css` |
| Shape that leans toward the mouse, light on a large card | `data-lean` around the shape, `<span data-light />` as the last child of the card | `portfolio/components/motion/pointer-effects.ts`, `portfolio/styles/pointer.css` |
| Count on an icon button | `m3-badge` | `portfolio/styles/kit.css` |
| Horizontal scroller with faded edges | `<ScrollFade>` | `portfolio/components/ui/scroll-fade.tsx` |
| Morphing shape | `<MorphingShape>` | `portfolio/components/motion/morphing-shape.tsx` |
| Framer Motion spring | `getFramerSpring("spatial" / "effects" / "micro")` | `portfolio/lib/shapes/spring-driver.ts` |
| Tabs that switch a panel | `<Tabs>`, with the shared indicator | `portfolio/components/ui/tabs.tsx` |
| Touch ripple | Automatic for kit parts. Add other selectors to `TOUCH_SURFACE_SELECTOR` | `portfolio/components/motion/touch-effects.ts` |
| Toast | `useToast()`. Two at most, the newer one below | `portfolio/components/interface-controls.tsx` |
| New theme or palette | `runColorChange` | `portfolio/components/interface-controls.tsx` |
| Colors from a photo | `readPhoto`, and `<PhotoColorsCard>` to try them on the page | `portfolio/lib/photo-colors.ts`, `portfolio/components/shell/photo-colors.tsx` |
| A size that follows the page | `--page-width`, never a size container (see "Sizes that follow the page") | `portfolio/app/globals.css` |
| A script that runs before the first paint | `<StartScripts>`. From a server component it would be sent twice | `portfolio/components/shell/start-scripts.tsx` |
| Going to a page from a script | `requestRoute` | `portfolio/components/motion/request-route.ts` |
| Icon | `<Icon name>`: Google's Material Symbols, rounded, weight 600. `filled` when it is selected or stands on a form. A new one: add its name to `scripts/material-symbols.mjs` and run it. No inline SVG and no "×" or "✕" text | `portfolio/components/icon.tsx`, `icon-paths.ts` (written by the script) |
| Wide rail | `setRailOpen()`, `isRailOpen()`. Its state is `data-rail` on the root, set before the first paint. What depends on the width of the page uses `--page-width`, which has the rail taken off | `portfolio/lib/rail.ts`, `portfolio/components/shell/rail-button.tsx` |

Some pages still set `--chip-*` or `--tag-*` variables. They hold that page's old look. **Delete them in the page's own pass**, so the part falls back to its M3 default.

## Values to use

### Shape

| Token | Value | Status |
| --- | --- | --- |
| `--shape-extra-small` | 4px | Official |
| `--shape-small` | 8px | Official |
| `--shape-medium` | 12px | Official |
| `--shape-large` | 16px | Official |
| `--shape-large-increased` | 20px | Official |
| `--shape-extra-large` | 28px | Official |
| `--shape-extra-large-increased` | 32px | Official |
| `--shape-extra-extra-large` | 48px | Official |
| `--shape-full` | 999px | Official role, our number |

- Nested corners: inner radius = outer radius − padding (official).
- Do not put decorative shapes behind text-heavy content (official).
- A shape wider than about 120px or one without a script, needs `--shape-curve-cookie` or `--shape-curve-clover`. The `--shape-polygon-*` outlines are 32 straight lines and show corners at that size. `<MorphingShape>` uses the curves by itself. A test compares them with the shape library.
- Do not use `scalloped` for anything large: its 16 lobes are pointed. Use `cookie`.
- **Material's 35 forms** have official names (m3.material.io/styles/shape/overview-principles). Their outlines are drawn by us, so do not present them as official. For anything larger than an icon use `<MaterialForm>`: its outline is exact at every size.
- An outline from an `<svg>` (`clip-path: url(#…)`) is as large as everything in its element, in Firefox also what reaches out of it. Give such an element `overflow: clip`.
- What a form holds must fit into it. `shapeReach` says how much room there is in every direction, and `lib/skill-looks.ts` finds the largest letters that fit. A test checks every skill.
- The hidden `<svg>` with the outlines (`<FormOutlines>`) needs a box, on paper too. In a `display: none` an outline does nothing, and the form is a square.
- A round focus ring disappears behind a form that is nearly square. Around a form that can be pressed it has corners of 28% (our choice).
- Cards use 12px (official). Larger card corners are our choice and belong to a hero moment only.

### Motion

Use the pairs in CSS as `transition: transform var(--m3-spatial-fast), opacity var(--m3-effects-fast)`. All are official.

| Token | Use for | Duration and curve | Spring (ratio / stiffness) |
| --- | --- | --- | --- |
| `--m3-spatial-fast` | Buttons, chips, switches | 350ms `.42,1.67,.21,.9` | 0.6 / 800 |
| `--m3-spatial-default` | Sheets, dialogs, cards | 500ms `.38,1.21,.22,1` | 0.8 / 380 |
| `--m3-spatial-slow` | Full-screen movement | 650ms `.39,1.29,.35,.98` | 0.8 / 200 |
| `--m3-effects-fast` | Color and opacity on small parts | 150ms `.31,.94,.34,1` | 1 / 3800 |
| `--m3-effects-default` | Color and opacity on larger parts | 200ms `.34,.8,.34,1` | 1 / 1600 |
| `--m3-effects-slow` | Scrims, full-screen fades | 300ms `.34,.88,.34,1` | 1 / 800 |

- Never use a spatial curve for color, opacity, border color or shadow.
- Prefer transitions with `@starting-style` to keyframes: a transition can be interrupted. Keep keyframes for loops.
- Overlays open on `spatial-default` with `effects-default`, and close on `spatial-fast` with `effects-fast` (our choice).
- Never write `transition: all`.
- Do not use `--motion-duration-short2` or `--motion-duration-short3`. They were never defined, so declarations that use them without a fallback do nothing.

### States

- State layer over the content color: hover 8%, focus 10%, press 10%, dragged 16% (official).
- Disabled: content 38%, container 10% (official).
- Focus ring: 3px, 2px away (official sizes). It uses `primary` (our choice). `clip-path` hides an element's own ring, so draw it on the parent with `:has(:focus-visible)`.
- Pressed buttons turn squarer. A sized button sets `--press-corner`, and touch uses the same value.
- Every hover rule sits inside `@media (hover: hover) and (pointer: fine)`.
- The hover layer pulls a light part toward the color of the card behind it. Where the two would meet, show an edge while it is hovered: chips on a card and text fields do (our choice).

### Color and elevation

- Dialogs `surface-container-high`; sheets `surface-container-low`; menus `surface-container`; toasts `inverse-surface` (official).
- Scrim 32%, `--m3-scrim` (official). The image lightbox keeps 76%, so screenshots stand out (our choice).
- Shadows: `--m3-elevation-1`, `-2`, `-3` only (Material Web). Dialogs 3, menus 2, sheets 1 (official).
- Selected: `secondary-container` with `on-secondary-container` (official). Filter chips use the quiet selection below instead (our choice).
- Navigation indicator: `primary` with `on-primary` (our choice). It is the shell's one accent, and in Default light `secondary-container` is only 1.06:1 against the bar.
- Quiet selection, for a choice that must not compete: `--m3-selected-container`, a 16% `primary` tint of `surface-container` (our choice). The theme control and filter chips use it. In the seed palettes every container role stands out about 5:1, so do not use one for something that should stay calm.
- Lists on a dialog or sheet: `surface-container-lowest` (our choice).
- **Colors of a project** (our choice, made with Material's HCT color space). Only the hue comes from the project: from its picture or its site, or one that suits it when it has neither. Tone and chroma are the same for all, so no card is louder than the next, and one contrast check holds for every project. A card is one tile in `primary-container`, with shapes, badges and buttons in `primary`. The top of its page, and the next project at the end of a page, are the other way round: the panel is `primary` with the name and the form in `primary-container`. In the dark a light panel would glare at that size, so there it is the pair of the card. Buttons on it take the site's green, in a palette made from one color its third color. The page around them keeps the palette the visitor chose. A project without a page has no color.
- **Colors a page opens with and ends in** (our choice, from official pairs): one role for the panel and another one for the form, each with its own text color, in `styles/stage.css`. In the dark the main colors are light and would glare at that size, so the panel takes a container color and the form is bright. A palette made from one color needs pairs of its own. Buttons on the panel use the page's two colors.
- **Colors of the poster and the widgets on Home** (our choice, from official pairs): each has a role for its form and the one for the words on it, at the top of `styles/poster.css` and `styles/widgets.css`. A form on another form needs 3:1, words 4.5:1. A test checks every pair in all palettes, light and dark. In the dark, green and purple are equally bright, so what lies on the green takes `primary-container`.
- **Colors of certificates and of the year on GitHub** (our choice, from official pairs): the badges take turns with four pairs and the months with five, so two beside each other are never alike. The year stands on `inverse-surface`, and in the dark on `surface-container-high`: turned around it would be the brightest thing on the page. All days are dots in one color, larger for more.
- **Colors from a photo** follow Google's steps: make it small, find its colors with `QuantizerCelebi`, rate them with `Score` (m3.material.io/styles/color/dynamic/user-generated-source and material-color-utilities, "Extracting colors"). Our choice: colorful pixels count for more, and up to four colors to try. The photo is read on the visitor's device, never sent and never stored.
- **Default palette steps** (our colors, Material's spacing of about 2 tones in light): low `#F5F2EC`, container `#F0EDE6`, high `#EBE6DD`, highest `#E6E0D5`; dark `#26232D`, `#2D2935`, `#36313F`, `#3F3A4A`. Show nesting with the next step, not with an outline. Outlines stay on filter chips and secondary buttons (official).

### Type

- Role names follow M3. This site's sizes are our choice; see `portfolio/styles/typography.css`.
- Official scale (size/line): display 57/64, 45/52, 36/44; headline 32/40, 28/36, 24/32; title 22/28, 16/24, 14/20; body 16/24, 14/20, 12/16; label 14/20, 12/16, 11/16.
- **Two typefaces.** Official: an expressive one for display and headline styles, a plain one for body and label, because small text must stay easy to read (m3.material.io/styles/typography/type-scale-tokens). Our choice: Google Sans Flex with full roundness, which matches the round shapes, for display, headline, title and key numbers. DM Sans for everything else.
- **Weights of the heading font** (our choice): 550 for normal styles, 750 for emphasized ones, 800 for key numbers. The words in the hero shape are 400 next to 800, the lead is 450. This font is much bolder than others at the same number, so do not carry weights over from another font.
- **Letter spacing of the heading font** (our choice): only `--type-display-tracking` (also for key numbers), `--type-headline-tracking` and `--type-title-tracking`.
- The heading font has the plain Latin letters, digits and common signs. Anything else shows in the stand-in font. To add a character or a weight, change and run `portfolio/scripts/heading-font.py`. It also cuts the copy in `offline.html`.
- `--type-stage` is for the title on a page's colored panel and `--type-stage-text` for the line below it. `--type-code` is for code, and `--type-hero-number` for the one number that is a hero moment (our choice).
- Never size text with container units such as `cqi`: Chromium can draw it at 0px for a moment after the window changes, and the page appears later.
- Use a `--type-*` token. No raw `font-size`, `font-weight` or `letter-spacing` in a page. Only words that are part of a picture take their size from it, with 12px as the smallest (our choice): the name on the poster, the name of a project on its page, a problem and the tools on that page, the coding numbers, the title a page ends with, and what stands on a widget, a badge or a month.
- Visible text never changes font. The web fonts use `font-display: optional`, with stand-ins of matching width in `portfolio/styles/font-fallbacks.css`. A font that arrives late waits for the next page (`portfolio/lib/late-fonts.ts`). The header stays then, so each word in its navigation keeps the room it had. A new font or weight needs its own stand-in.
- What stays on the screen while the page changes, such as the name in the header, has the width of its real font from the start. Otherwise it pushes its neighbors when the font takes over.

### Component sizes

| Part | Official | This site today |
| --- | --- | --- |
| Button, small | 40px high, 16px sides, 20px icon, 8px corner when pressed | Same, with a 48px touch target |
| Button, medium | 56px high, 24px sides, 24px icon, 12px corner when pressed | Same |
| Button, large | 96px high, 48px sides, 32px icon, 16px corner when pressed | Same. One per page, for its main action (our choice) |
| Button without a size | None | 52px (our choice). Give it a size in the page's own pass |
| Icon button, small | 40px container, 24px icon, 48px target | 48px container, 24px icon (our choice) |
| Icon button, medium | 56px container, 24px icon, 12px corner when pressed. Narrow 48px, wide 72px. Square: 16px corner. Outline 1px | Same |
| Icon button, large | 96px container, 32px icon, 16px corner when pressed. Square: 28px corner. Outline 2px | Same, only beside the large button on Home |
| Filter chip | 32px high, 12px corner, 8px when pressed, round when selected (new in 2026) | Same corners, 48px high (height is our choice) |
| Switch | 52×32px, handle 16 / 24 / 28px | Same |
| Overlay corners | Dialog and sheet 28px, menu and snackbar 4px | Dialog and sheet the same, the large windows for the search and the colors as round as a panel; menu and toast 16px (our choice) |
| Dialog | 280 to 560px wide, 28px corner, 24px padding | Same; the badge and skill dialogs are wider (our choice) |
| Bottom sheet | Up to 640px wide, 28px top corners, 32×4px handle | Same, with 56px of backdrop left visible. On medium it opens beside the rail (our choice) |
| Text field | 56px high, 16px corners, no line; in use it shows the raised label and the caret (new in 2026) | Same, on `surface-container-lowest`. In use also a 2px `primary` ring, and a hint of it under the mouse (our choice) |
| Navigation bar | 64px high, 56×32px indicator | Same |
| Navigation rail | 96px wide, 56×32px indicator | Same. Four destinations and "More" on medium, all six from 840px |
| Navigation rail, opened wider | The names stand beside the icons, items 56px high | Same, 220px wide. Only from 1320px, so the page keeps its room (our choice) |
| Floating toolbar | 64px high, at least 16px from the edges, 48px targets. Not together with a navigation bar. When the page scrolls it may stay, leave or fold | Same, in `primary-container` (the official "vibrant" colors). It stays |
| Large button beside it (FAB) | 56, 80 or 96px, with 16, 20 or 28px corners and a 24, 28 or 36px icon | 80px, and 56px on screens under 360px |
| Carousel | 28px corners, 8px gaps, 8px above and below, small items 40 to 56px wide. "Hero" is one large and one small item, "multi-browse" has a medium one too | Same, but the small items are strips: 56px on a phone and 88 to 128px from 720px on, with corners of half the narrowest one, because the name of the project stands in them (our choice). "Hero" below 720px. From 1160px on there is a fourth item |
| Connected button group | 2px gaps, 8px inner corners, 4px when pressed, round when selected | Same, 48px high |
| Loading indicator | 48px container, 38px shape | Same; larger inside the large button. The timing is our choice |

### Forms and messages

- A field is lighter than its form, because Google's `surface-container` is the color of the form itself (our choice). A page sets `--field-container` for that.
- A wrong field gets a 20% tint of `error` (our choice). Google's `error-container` is a strong red in the seed palettes, and the red words on it would be 2.3:1.
- A field has no line, so it gets an edge for visitors who ask their system for more contrast (our choice).
- Google no longer recommends chips that open or start something (assist and suggestion chips, 2026). The chips on Skills and Achievements stay chips (our choice).
- Error text needs a `surface-container` behind it. On `primary-container` and `secondary-container` it is unreadable in seed palettes (1.7 to 2.3).
- When an error takes the place of a hint, give both their own `key`. Otherwise the same element is reused and the error may not be read aloud.
- Keep room for the longest message, so nothing moves when it appears.
- Show success only after the server says so. Test forms with made-up answers only.

### Slow connections

A browser can paint before all the HTML is here, so a later part must not move an earlier one.

- Give rows and columns that fill later a fixed size or place.
- Where that is not possible (centered, shared or reordered space), mark the parent `data-whole` and end it with `<span data-whole-end hidden />`. It is painted once it is complete. Use it only for a few KB of HTML.
- Where only something at the bottom would move, hide just that until the end is here.
- The responsive suite sends every page in two pieces, cut at 12 places, at 390 and 1440px. A unit test finds a `data-whole` without its end: such a part would never appear.

### Sizes that follow the page

- Use `--page-width`: what is left between the margins of the page. It is exact because the site keeps the place of the scrollbar free (`scrollbar-gutter`).
- **No `container-type` and no `cqi`, `cqw` or `cqh`** in anything that is drawn when a page opens. With them, Chrome lays out the whole page before its fonts are there, and then once more. That cost 100 to 300 ms on a slow phone. A test names the one file that may use them, for a dialog that is closed then.
- Playwright hides scrollbars but keeps their place, and then `100vw` is 15px too wide. Start it with `ignoreDefaultArgs: ["--hide-scrollbars"]`.

### Low windows

A phone held sideways, or a page zoomed to 200%, leaves less than 480px of height (`--short-window`). Look at every new opening there: the title must be on the first screen, and nothing may lie on it.

### Section links and sticky parts

- Every section that has an address needs a `scroll-margin-top` that clears whatever sticks above it. The page itself adds 36px.
- A page opened at a section lays out all its sections at once, because skipped sections only have estimated heights and the jump would miss. `#main-content:has(:target)` sets `--skipped-sections` for that, so write `content-visibility: var(--skipped-sections, auto)`, never plain `auto`.

### Long pages on a phone

- Below 600px, cards and groups under the first screen use `content-visibility: var(--skipped-sections, auto)` with an estimate near their real height. Without it the first paint waits for all of them.
- Drop the estimate as soon as a filter changes what is shown.
- The browser still lays out everything within about 1.5 screens below the first one. Give parts that are always there the class `next-frame`: below 840px they are laid out one frame after the first paint. The widgets and the projects on Home do it at every width. No script is needed. They need their real height for that one frame, from their own size as on the wall of skills, or as `contain-intrinsic-block-size`.
- Content in such a section can be clipped and positioned by it. Place floating parts with `position: absolute`, not `fixed`.
- What only appears after an action is loaded then (`lazy`), and asked for by what leads to it, so that nobody waits. The card with the colors of a photo does that.
- A card that can be skipped cannot take its rows from the grid (`grid-template-rows: subgrid`): Chrome then lays its parts on top of each other. Below 600px, give it rows of its own.

### Cards that share their rows

- A picture with an `aspect-ratio` needs `width: 100%` there. Without it, Safari makes its row too low and the picture covers the title.

## Checklist for each page pass

1. Capture before screenshots.
2. Name the one hero moment.
3. Delete the page's `--chip-*` and `--tag-*` overrides, and its rows in the migration table in `M3E_LOG.md`.
4. Replace raw colors, radii, durations, easings, font sizes and weights with tokens.
5. Check every state in rule 7, in light and dark, Default plus two seeds.
6. Capture after screenshots, run every check in rule 11, and compare LCP, CLS and long tasks with the build before the pass.
7. Add the result to `M3E_LOG.md`.

Run at most three browser test processes at once: more makes the intro check fail. Run speed measurements and `npm run test:loader` with nothing else running.
