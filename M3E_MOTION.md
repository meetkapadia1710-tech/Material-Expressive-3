# M3E motion

How things move on this site. Read it together with `M3E_RULES.md`: that file has the values, this one says when to use them. Official pages were read on 23 December 2026 (links at the end).

**Official** means Material 3 says so. **Our choice** means we decided it, or the web needs it.

## Phone problems to fix first

Not tested yet. No row of `DEVICE_TEST_SHEET.md` is filled in. Rows 12 to 26 are about these motions, and rows 2, 3, 4 and 7 about touch. Copy every failed row here.

## The rules

1. **Purpose.** Motion shows what was pressed, what changed or where something went. Otherwise leave it out. A passing mouse gets one movement as an answer, more only where it was asked for: project cards, the main button on Home, the next and previous cards.
2. **Standout.** One per page. Everything else is quick feedback.
3. **Reuse.** Keep the current springs, `MorphingShape`, `useItemMotion`, the navigation indicator, the ripple and the card-to-page transition. No second versions.
4. **Transitions.** An item that opens grows from its source and returns to it. Pages move in navigation order. Everything can be interrupted and reversed.
5. **Press.** Shape and size respond within one frame. In button groups, neighbors give way slightly. A cancelled touch does nothing.
6. **Scroll.** Native scrolling on touch. Reveals run once, and never on the first screen or the largest item. Content is visible without scripts. CSS scroll timelines where supported, with a static fallback. Reveals are the exception, because of rule 11: they run on time.
7. **Cursor.** Mouse only, and our choice. Allowed: a shape that leans slightly toward the pointer, and a soft highlight that follows it on large cards. No custom cursor, trails or moving text.
8. **Reduced motion.** Short fades or instant changes. Instant means no transition at all (`app/globals.css`), not a very short one.
9. **Cost.** Animate `transform` and `opacity` where possible. Shape morphs only on small areas or on the page's standout. Nothing runs offscreen or in a hidden tab.
10. **Limits.** CLS 0, Accessibility 100, no slower LCP, no longer long tasks. The loader, content, colors and layout stay as they are.
11. **Stop rule.** If an effect drops more frames than the build before it, simplify or remove it, and write down why in `M3E_LOG.md`.

## Patterns

| Pattern | Status | Shared part |
| --- | --- | --- |
| Springs: spatial for position, size and shape, effects for color and opacity. Fast for small parts, default for part of the screen, slow for all of it | Official [1][2] | `--m3-spatial-*`, `--m3-effects-*`, `getFramerSpring` |
| Springs as curves on the web | Official [2] | The same tokens |
| Small card or button opens into something larger, and closes back into it (container transform) | Official [3][4] | Project card, or its quick preview, to page: `lib/shared-project.ts`. Dialog: `<Modal source>` **new** |
| A picture opens as itself: the viewer starts exactly on it, and returns to it | Official: this suits image galleries [3] | `<Modal source>` with a `frame` **new** |
| Sheet slides in from the edge it belongs to | Official [3] | `<Modal variant="sheet">`, and `compact="sheet"` below 600px |
| The More sheet grows out of its button | Our choice | `<Modal variant="sheet" source>` |
| A sheet can be swiped away. It follows the finger, keeps its speed and can be caught again | Swiping it away is official [9]. The rest is our choice | `<SheetDragHandle>` |
| A menu opens away from the edge it hangs on, out of its chip | Official [3] | `<MaterialSelect>` |
| The old page fades out before the new one fades in | Official [4] | `motion-runtime.tsx`, `held-page.tsx`, `app/globals.css` |
| Both move 12px in navigation order: sideways with the bar and the header, up or down beside the rail | Our choice. Official has no direction [3][4] | The same |
| From project to project, the page comes in 32px from the side of the link. A code sample does the same from the side of its tab | Our choice. Official: what lies side by side slides without a fade [3] | The same, and `code-samples.tsx` |
| A dialog of the shell returns to its control before the page changes. One that belongs to the page fades away with it | Our choice | The same |
| The selection slides to the new destination and stretches on the way. It leaves 70ms before the page, so both are one movement | Our choice, on official springs | `slideNavigationIndicator`, `INDICATOR_LEAD_MS` |
| The top bar has the page's color, and a surface of its own once the page scrolls | Official [10] | `styles/shell.css` |
| A theme spreads from its control. A palette blends all colors at the same time | Our choice | `runColorChange` |
| Toasts only move upward. A second one lifts the first | Our choice. Official is one at a time [11] | `useToast()` |
| Pressed: ripple and state layer | Official [7] | `touch-effects.ts`, `m3-state` |
| Pressed button gets squarer corners, under a mouse and under a finger | Official [6] | `--press-corner` |
| Under a finger, what is pressed also gets a little smaller. From 130px height on, only its size answers | Our choice | `touch-effects.ts` |
| In a standard group, the pressed button gets wider and its neighbors narrower | Official [6]. It says 15% wider. Ours is 6px on each side that has a neighbor | `m3-group` **new** |
| In a connected group, only the pressed button changes its shape | Official [6] | `m3-connected` |
| The theme options and the skill types give way to each other all the same | Our choice | `m3-connected m3-group` |
| A shape changes when it is pressed, selected or hovered | Official [5] | `<MorphingShape>` |
| Filtering: items that stay travel to their new place, up with the nearest to the top first, down all at once. The others grow in, or shrink and fade. All of them set off within 120ms. What is below the list moves along | Our choice | `useItemMotion` |
| A group that holds more or less stretches, while what is in it travels | Our choice | `useItemMotion` with a ground **new** |
| A number that changes rolls over: up when it grows, down when it falls | Our choice | `<RollingText>` **new** |
| The search bar gets squarer corners while it is in use | Our choice | `.m3-search` |
| An empty list: once the items have faded, its shape morphs in and rests | Our choice | `<EmptyState>` |
| An icon turns into another, such as "copy" into a check, and back | Our choice | `<IconSwap>` **new**, `<IconButton done>` **new** |
| The send button closes to a circle around the loading indicator. The same circle becomes the shape that confirms the message. After a failure it opens again | Our choice | `contact-form.tsx` **new** |
| A field in use: its label moves up and a ring fades in. The example text comes when the label is out of its way | The label is official, the ring and the timing are our choice | `<TextField>` |
| An error fades in where the hint was. The hint keeps its room, so nothing moves | Our choice | `<TextField>` |
| Behind the icon of a profile link, a small shape shows only on hover, focus and press | Our choice | `contact-page.tsx` |
| A touch that turns into a scroll, or slides off, does nothing | Our choice | `touch-effects.ts` |
| Items rise 32px into place when they scroll in, once. Those that come in together follow each other, 35ms apart | Our choice | `data-reveal` **new** |
| A large shape turns a quarter and changes its outline while the page scrolls away from it | Our choice | `<MorphingShape scrollShape>` **new** |
| A small shape morphs once when it is first seen, as soon as the page is at rest | Our choice | `<MorphingShape morphOnView>` **new** |
| Shapes in a list do that one after the other, 45ms apart | Our choice | The same, with `order` **new** |
| The shape behind a screenshot moves slower than the page: 96px over the first 800px | Our choice | `project-detail.module.css` |
| A wavy line beside the contents shows how far the reader is | The wavy progress indicator is official [12]. Moving it with the scroll is our choice | `<SectionNav progress>` **new** |
| A timeline: the line fills down to 60% of the screen. Each shape is a small ring until the line gets there, then it grows into its full form. The current entry grows most. Scrolling up turns it around | Our choice | `components/about/timeline.tsx` |
| The path of the roadmap fills once when it is first seen, up to the current stage and no further | Our choice | `data-seen` **new** |
| The parts of a ring grow once, 120ms apart, each together with its bar. The number in the middle is the real one from the start. A choice makes one part thicker, the others quieter, and rolls the number | Our choice | `leetcode-widget.tsx`, with `data-seen` |
| A calendar comes in as one wave, week by week, once | Our choice | `contribution-chart.tsx` **new** |
| The day under the mouse or of the arrow keys gets round and grows by half. Its tooltip follows it from day to day | Our choice | `contribution-chart.tsx` **new** |
| A link to a document gets rounder. A document without a link stays still | Our choice | `achievements-page.module.css` |
| Swiping between pictures is the browser's own scrolling | Our choice | `project-pictures.tsx` |
| The arrow of a next or previous card moves 4px in its direction | Our choice | `project-detail.module.css` |
| A shape leans up to 6px toward the mouse | Our choice | `data-lean` **new** for any shape; Home had its own |
| A soft light follows the mouse on a large card | Our choice | `data-light` **new**: the code was there, but no card could use it |
| On Home, a circle under the mouse shows a second layer of the statement | Exception to rule 7, asked for. Touch shows the finished words | `svg-mask-effect.tsx` |
| Reduced motion: fades instead of sliding or scaling, no parallax or shape morph | Official [4] | Built into every part |

## Where our rules and Material differ

- **Pages in navigation order.** Material uses a plain quick fade between top-level pages and advises against sliding them. Ours is a 12px nudge, not a slide. Do not make it larger. Only between two projects it is 32px, because they lie side by side.
- **Neighbors in button groups.** Material does this in standard groups only. In connected groups neighbors stay still, so `m3-connected` alone does not do it. The theme options and the skill types do, because they were asked to react to each other.
- **Toasts.** Material shows one at a time and never stacks them. Ours are two at most, so a message is not lost when the next one comes.
- **Bouncy transitions.** Material keeps common transitions simple, without a visible bounce. Dialogs use the default spring, which overshoots by about 1%. Do not use the fast spring to open something large: it overshoots by 9%.

## What costs frames

Measured on this site. Each of these was tried and taken out again.

- **A script per frame.** Work out the frames once and give them to `element.animate`. A thrown sheet dropped 21% of its frames with a script and none without.
- **A page-wide `:has()` with something inside it**, such as `html:has(…) .bar`. Every press then restyles all parts named in any such rule: 85 elements, twice per tap. Let the parent set an inherited value, or put a mark on the part itself. `html:has(…)` alone is fine.
- **An inherited value that changes on the root**, or reading a size right after changing the root. Either restyles all 700 to 900 elements.
- **A clip over the whole page.** Every frame draws the page again. The theme circle takes 380ms, not the 500ms of the default spring.
- **A scroll timeline on many items.** Every waiting item is restyled on every frame. Reveals dropped 23% of their frames that way, and 6% when they run on time.
- **Turning an element that has a `clip-path`.** It needs a layer and a mask of its own, and all that is painted after it gets more layers: 22 instead of 5 on Home. Turn the points of the outline.
- **`var()` in keyframes.** It is read again on every frame. Write the value out.
- **Many parts that start together.** 53 weeks of the calendar, each with a fade and a rise of its own, dropped 2 to 8% of the frames. One soft edge that moves over the whole chart (`mask-position`) drops none.
- **A bar that grows in width.** What stands beside it moves on every frame, and that counts as a layout shift (CLS). Make both as wide as the whole and clip them.
- **A position that children take over with `inherit`.** Then any change on the parent restyles the children too. Give the style to the part that moves.
- **A mark on a box, with a rule for what is inside it**, such as `[data-x] > :not(…)`. Setting the mark restyles all of the box: 468 elements in the middle of a page change. Mark the part that moves.
- **A `::selection` rule for every element.** It restyles the whole page at both ends of a page change. Give it to `body`, which hands it down.
- **Work while the browser swaps two pages.** The screen stands still until it is done. So the new page is drawn before, and only the swap waits (`held-page.tsx`).
- **A morph while the page scrolls.** Both draw again on every frame. Wait until the page is at rest. A shape that must follow the scroll gets a still box with `will-change: transform`, so only that box is drawn again.
- **A script for every small shape in a list.** The icons of the project rows dropped 2% of their frames under a moving mouse. With CSS alone (`<MorphingShape plain>`) they drop none.
- **Something invisible that is still there**, such as the indicator in a button at rest or a second icon in every chip. It is restyled together with its parent. Take it out with `display: none`, and let it grow in with `@starting-style`.
- **A whole card that changes its corners.** Every frame draws the card again. Its size alone costs nothing.
- **An outline that a script works out for every frame.** Sending dropped 7% of its frames that way and 3% before. Two outlines with the same number of points are enough, the browser finds what lies between.
- **Asking the browser once per item**, with `getAnimations()` or by reading a token. Each question makes it work out the styles again. Keep your own list, and read a token once, as `playMotion` does.

## What makes a phone jump

Whatever sticks out of the page makes a phone's page wider for that long, even if `clip-path` hides it. Then everything that is fixed to the screen jumps: the bottom bar moved by up to 269px for 350 ms while a number rolled over. No event tells about it.

- Make a helper no larger than what it shows.
- The app is cut at the edge of the screen (`#portfolio-app` in `app/globals.css`), so a card may set off from outside.
- The responsive suite watches every phone page for it, frame by frame.

## The new parts

### Going to another page

From a script, call `requestRoute(href, router.push)` (`components/motion/request-route.ts`), not `router.push`. Then it is the same as with a link:

1. The indicator leaves. React draws the new page out of sight, while the old one still works.
2. The browser photographs the old page and the new one is let in. Only this moment freezes the screen.
3. The two pictures move. Address, title and focus already belong to the new page.

- Without view transitions (before Chrome 111, Safari 18 and Firefox 144 [13]) only the new page is seen coming in.
- "Back" opens a page where it was left. In Safari before 26.2 and Firefox before 147, "forward" is a plain change.
- What stays in the layout on every page and is not fixed, such as the footer, goes into `<PerPage>`. Otherwise it counts as something that jumped (CLS).

Before you change `motion-runtime.tsx`:

- On "back", a browser scrolls the old page first. So the scroll of an entry that is left belongs to the script, and that of the page that is here to the browser (`history.scrollRestoration`, one setting per entry).
- The place on a page is a part of it (a project card or a section) and its height on the screen, not only a distance from the top (`lib/page-place.ts`). Sections that nobody has seen yet have a guessed height, so the distance alone was up to 1212px wrong. The page is put right in the same frame in which such a section gets its real height.
- React draws a "back" in one piece, and throws the page away if it has to wait. So the event is stopped and sent again a moment later. If the new page is just coming in, Next.js needs it at once.
- A link within the page makes an entry that Next.js does not know. "Back" to it changed the address but not the page, so `bootstrap-scripts.ts` gives it the state of the entry before.
- Firefox forgets a `history.back()` in the same millisecond as a new entry. A page cannot prevent that.

### A card that becomes a page

`{...projectPart(slug, "panel")}`, and the same for `"shape"`, `"picture"` and `"title"`: on the card, in its quick preview and on the page. `lib/shared-project.ts` and `app/globals.css` do the rest, in both directions.

- The browser cannot photograph what lies in a section it still skips (`content-visibility`). That section is opened first.
- Measure first, then name the parts: every look at the page after that costs a layout.
- Give each part a `z-index`. Cancel what plays on `::view-transition-*` at the end, or it paints over the next change.

### A dialog that grows from what was pressed

```tsx
const opener = useDialogSource(); // lib/grow-from-source.ts
<button onClick={(event) => { opener.from(event.currentTarget.closest(".project-card")); setOpen(true); }}>
<Modal open={open} source={opener} …>
```

- It starts and ends in the exact place and form of its source, with `transform` and `opacity` alone. On the way its contents are squeezed, so they come in 50ms later and leave first.
- Pass `from` the thing that opens: the card, not the small button on it. Call it in the click handler, before the state changes: measuring later dropped frames.
- To return to another place, such as the next screenshot, call `returnTo` with that while the dialog is open.
- When the dialog shows the source itself, such as a picture in a viewer: `useDialogSource(frame)`, with a ref to the box that the picture fills. Give a white picture its ground as a layer of its own, and fade only what is around it.
- It measures again on closing. If the source is gone or off the screen, the dialog closes the usual way. It also opens the usual way when `from` was not called, such as with the browser's forward button.
- Closing halfway turns it around from where it is.
- With a `source`, a sheet grows out of what was pressed too: `variant="sheet"` at every width, `compact="sheet"` below 600px. Without one it slides up from the bottom edge.
- A small source, such as a skill chip, fades out while it is the dialog (`data-away` in `skills-explorer.module.css`). Otherwise there are two of it.
- `from(pressed, home)` returns to another place than it came from, such as the search button in the header.
- Always pass `open`. Without it there is no closing motion.
- Just after opening, a dialog ignores the second half of a double click or double tap (`lib/show-dialog.ts`). Otherwise that presses what has just appeared under the pointer. Open a `<dialog>` of your own with `showDialog`, and give it `onClickCapture={ignoreEcho}`.
- Safari and Firefox take a closed dialog away at once, so other dialogs have no closing motion there. One with `source` stays drawn until it is back. Put its `<Modal>` outside any section that clips its content.

### Neighbors that give way

- Add `m3-group` to the element that directly holds the buttons. They need a size (`button--small`, `--medium`, `--large`) or are icon buttons.
- It adds no layout. The row keeps its size, so nothing outside it moves.
- Where a page stacks the buttons, set `--group-give: 0px` there. Material: groups do not interact vertically.

### Items that rise in on scroll

- Add `data-reveal` to the items, never to their text or to a whole page. An item moves down while it is still out of sight, and rises on the default spring when it comes in. No script per frame.
- Nothing is prepared until the first scroll. What is on the screen then stays still for good. That covers the first screen and the largest item.
- Only movement, no fade: text always keeps its contrast.
- What the visitor jumps over just stands there. What leaves the screen while it rises is in place at once. Nothing rises a second time.
- Nothing rises without that mark. The reveal that once did it for whole pages is gone.

### A shape that follows the scroll

- `<MorphingShape scrollShape="clover">`: over the first 640px of scrolling the shape turns a quarter and becomes a clover, and goes back the same way. Hover, press and selection keep working on top of it.
- Only the outline turns. Words go next to the shape, not into it.
- Chrome and Edge 115, Safari 26 and Firefox 159 have scroll timelines [8]. In older browsers, and with reduced motion, the shape just stands there.

### A line that fills with the scroll

- The line is CSS alone: a `view()` timeline. The shapes beside it have `data-ahead` until an `IntersectionObserver` sees them above the same place on the screen.
- Why not all in CSS: a scroll timeline sets values, but it starts no spring. In Safari and Firefox a transition does not begin when a keyframe changes its value.
- The finished timeline is the normal look. The rings exist only where scroll timelines and scripts work and motion is wanted. So there is nothing to undo without them, on paper or with reduced motion.
- `data-ahead` is there from the first paint. The first look at the page sets everything without a spring (`data-still`), so "back" opens it as it was left.

### A list that is filtered

```tsx
const { root, remember } = useItemMotion<HTMLDivElement>();
const change = (next) => { remember(); setFilters(next); };
<div ref={root}>{items.map((item) => <article data-motion-item hidden={!shown(item)} …>)}</div>
```

- All items stay in the page and only switch `hidden`. Call `remember` right before the change.
- A change halfway starts from what is on the screen, so quick filtering never waits in line.
- An item keeps its old size at the first moment and grows or shrinks on the way. Items in a hidden group leave with it.
- The box with `root` is positioned and holds its margins in: a grid, or `display: flow-root`. Otherwise it moves when its first group is hidden.
- A leaving item is outside the layout. If it takes its rows from the grid (`subgrid`), give it rows of its own for `[data-leaving]`.
- Items may contain items, such as a group with skills. Its background is then a first child of its own, `data-motion-item="ground"`: that stretches and keeps its corners round, while the skills travel and keep their form.
- Nothing travels further than one screen. What comes from far away starts just outside, and what goes far away stops there.
- What stands after the list on the page, down to the footer, moves along by itself.

### Playing a motion from a script

`playMotion(element, frames, "--m3-spatial-default")` (`components/motion/motion-tokens.ts`). Never read the duration of a token yourself: the build shortens `350ms` to `.35s`, and what reads that as a number plays for a third of a millisecond.

### One object with two roles

The result of the contact form is another element than the button. It looks like one because it starts as the other one ends: in its place and size, as a circle, with the indicator in the same turn and outline (`takeOver` in `contact-form.tsx`). The indicator in it stands still, so only one is ever running.

### Small parts

- `--press-corner` on a control: its corner while it is pressed, with a mouse or a finger. A control with a `transition` of its own has to list `border-radius` and `scale` in it, or it jumps under a finger.
- `<RollingText>` around one line of text. When a number in it changes, the new one pushes the old one out. Both stay solid and are cut at their line, so the number can be read at once. It is read aloud as normal text.
- `<IconSwap icon="copy" on={copied} />`: the icon shrinks away while the check grows in, and back.
- `data-seen="false"` on anything that moves once when it is first seen. It becomes `"true"` when most of it is on the screen, the page is at rest and the loader is gone (`lib/when-seen.ts`). Its styles do the rest. Prepare the first look only inside `@media screen and (scripting: enabled) and (prefers-reduced-motion: no-preference)`, so everyone else gets the finished one.
- `data-shape-scope` on a row or card: the shape inside answers to hover, focus and press anywhere on it. When the card opens nothing, that is all it does: no lift, no ripple, no hand cursor. With `data-shape-scope="hover"` it leaves out the press, for a box with controls of its own, such as a group of skills.
- A shape without that mark stands still. That is right for the large ones at the top of a page.
- `<EmptyState page mark="404">` is a whole page with one message. `public/offline.html` is its copy with a few lines of script of its own, because without a connection it can load nothing. Change both together: a test compares them.
- Every `--shape-polygon-*` in `styles/shapes.css` starts at the top. If one starts elsewhere, it turns and shrinks to half its size on the way to the others. A test checks it.
- `<MorphingShape plain>` for small shapes in a long list. They change with CSS alone. With `morphOnView="return"` and `order={index}` they morph once, one after the other.
- `<SectionNav>`: a pressed link is marked at once and stays marked on the way to its section and while the page rests there. When the page goes anywhere else, whatever scrolls it, the mark follows again.
- `<SectionNav progress>`: the line ends beside the link of the section that is being read. The browser moves it. Without scroll timelines, or with reduced motion, there is no line.

### Mouse only

- `data-lean` on the still box around a shape: the shape glides up to 6px toward the mouse. Words on it are a second child with `data-lean-still`, and stay where they are. A rule that switches a transition off for the whole shape also stops the glide, and it jumps from place to place: name only the property that must not move by itself. For something large, such as a screenshot, `data-lean="6"`: 6px from one side to the other, so up to 3px.
- `<span data-light />` as the last child of a large card with its own background. The light lies under the content and takes the place of the even hover tint: both together left small text with too little contrast.
- Both stop when the element leaves the screen, on scroll, on Tab, in a hidden tab and with reduced motion.

## Every effect, page by page

This is the complete list. An effect that is not in it is a mistake, or belongs in here.

| Page | Standout | Answers to a mouse, a finger or a key | By itself, or with the scroll |
| --- | --- | --- | --- |
| Every page | The selection slides to its new place, and the page follows in the same direction | Ripple and state layer. A pressed control changes its corners, under a finger also its size. The logo changes its shape. Search, More, palette and shortcuts open out of their button and return to it. The theme options give way. A theme spreads from its control, a palette blends in. Sheets follow the finger. Toasts go up | The header gets its surface |
| Home | The hero shape leans toward the mouse, changes when it is pressed, and turns with the scroll | Project cards: shape, picture, light and shadow. A card opens into its page. The arrow of the main button. The shape on the building banner. The second layer of the statement. The 3D pass opens out of its button | The number shapes, once. What is below the first screen rises in, once |
| Projects | Filtering: cards travel, grow in and shrink away as one group | Cards as on Home. The icons of the rows. The search bar and the chips. The menu opens out of its chip, the preview out of its card or row | The count rolls after a filter. The shape of the empty list, once |
| Project page | The card becomes the panel at the top, and returns | The screenshot leans. Pictures open out of their place and can be swiped. Next and previous: the shape, the arrow, and the page comes from that side | The shape behind the screenshot is slower than the page. The mark and the wavy line beside the contents. The feature icons, once |
| About | The timeline: its line fills, and each shape grows from a ring into its full form | The clover leans. The icons of the community cards | The clover turns with the scroll. Schools and learning rows rise in, once |
| Skills | A skill chip grows into the list of its projects, and the list returns to it | Filtering: skills travel while their groups change size. The skill types give way. The shape of a group. Code samples come from the side of their tab. "Copy" becomes a check | The count rolls after a filter. The group shapes, once. The path up to the current stage, once |
| Achievements | The LeetCode ring: its parts grow one after the other, and a choice moves ring, bars and number together | The shapes of the platform cards. The marked day of the calendar and its tooltip. Links to a document get round. "Copy" becomes a check | The calendar comes in as one wave, once. The mark of the section links |
| Contact | The send button becomes the loading indicator, then the shape that confirms the message, or the button again | The label and the ring of a field. Errors fade in. The topic chips. "Copy" becomes a check. The shapes behind the icons of the profile links | Nothing |
| Resume | None | The buttons only. Paper stays the same | Nothing |
| 404, offline | The shape leans toward the mouse and changes while it is pressed | The buttons only | Nothing |

Taken out at the end, because something beside them already gives the answer: the arrow on project cards, the badge on pictures that grew, the arrow on document links, and the change of the large shape at the top of Home, Projects, project pages, About, Skills and Achievements under a passing mouse.

One thing does not follow the rules: the loader's Skip button lifts and leans toward the pointer, text included. The loader stays as it is.

## Checks for every prompt

- Mouse, touch, keyboard, reduced motion, rapid input, back and forward, at 390, 768 and 1440px.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:responsive`.
- Frames, LCP, CLS and long tasks against the build before, in alternating order on the same computer.
- Safari's engine in Playwright draws without the graphics card on Windows, and then crashes in page changes. Safari does not. Start it with `ignoreDefaultArgs: ["--disable-accelerated-compositing"]`.
- Measure a swipe with real touch events. `Input.synthesizeScrollGesture` with the source "touch" scrolls nothing in headless Chromium, so it always reports a perfect result. Count only the frames in which the page scrolls: at rest, Chromium also counts frames without anything new to show.
- Measure a press with raw mouse events (`mouse.down`, `mouse.up`). Playwright's `click()` first runs checks inside the page, and at a quarter of the speed those cost more than the page.
- Film the whole screen once, not only the part that moves, and look at the pictures. The jumping bar was found that way and in no other check.
- Results in `M3E_LOG.md`.

## Sources

1. https://m3.material.io/styles/motion/overview/how-it-works
2. https://m3.material.io/styles/motion/overview/specs
3. https://m3.material.io/styles/motion/transitions/transition-patterns
4. https://m3.material.io/styles/motion/transitions/applying-transitions
5. https://m3.material.io/styles/shape/overview-principles and https://m3.material.io/styles/shape/shape-morph
6. https://m3.material.io/components/button-groups/specs and https://m3.material.io/components/button-groups/guidelines
7. https://m3.material.io/foundations/interaction/states/applying-states
8. https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline
9. https://m3.material.io/components/bottom-sheets/guidelines
10. https://m3.material.io/components/app-bars/guidelines
11. https://m3.material.io/components/snackbar/guidelines
12. https://m3.material.io/components/progress-indicators/specs
13. https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API
