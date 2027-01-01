# M3E motion

How things move on this site. Read it together with `M3E_RULES.md`: that file has the values, this one says when to use them. Official pages were read from 23 to 25 December 2026 (links at the end).

**Official** means Material 3 says so. **Our choice** means we decided it, or the web needs it.

## Phone problems to fix first

Not tested yet. No row of `DEVICE_TEST_SHEET.md` is filled in. Rows 12 to 26, 31 to 36 and 46 to 50 are about these motions, and rows 2, 3, 4 and 7 about touch. Copy every failed row here.

## The rules

1. **Purpose.** Motion shows what was pressed, what changed or where something went. Otherwise leave it out. A passing mouse gets one movement as an answer, more only where it was asked for: project cards, the main button on Home, the next and previous cards.
2. **Standout.** One per page. Everything else is quick feedback.
3. **Reuse.** Keep the current springs, `MorphingShape`, `MaterialForm`, `useItemMotion`, the navigation indicator, the ripple and the card-to-page transition. No second versions.
4. **Transitions.** An item that opens grows from its source and returns to it. Pages move in navigation order. Everything can be interrupted and reversed.
5. **Press.** Shape and size respond within one frame. In button groups, neighbors give way slightly. A cancelled touch does nothing.
6. **Scroll.** Native scrolling on touch. Reveals run once, and never on the first screen or the largest item. Content is visible without scripts. CSS scroll timelines where supported [8], with a static fallback. Reveals are the exception, because of rule 11: they run on time.
7. **Cursor.** Mouse only, and our choice. Allowed: a shape that leans slightly toward the pointer, and a soft highlight that follows it on large cards. No custom cursor, trails or moving text.
8. **Reduced motion.** Short fades or instant changes. Instant means no transition at all (`app/globals.css`), not a very short one.
9. **Cost.** Animate `transform` and `opacity` where possible. Shape morphs only on small areas or on the page's standout. Nothing runs offscreen or in a hidden tab.
10. **Limits.** CLS 0, Accessibility 100, no slower LCP, no longer long tasks. Content, colors and layout stay as they are.
11. **Stop rule.** If an effect drops more frames than the build before it, simplify or remove it, and write down why in `M3E_LOG.md`.

## Patterns

| Pattern | Status | Shared part |
| --- | --- | --- |
| Springs: spatial for position, size and shape, effects for color and opacity. Fast for small parts, default for part of the screen, slow for all of it | Official [1][2] | `--m3-spatial-*`, `--m3-effects-*`, `getFramerSpring` |
| Springs as curves on the web | Official [2] | The same tokens |
| Small card or button opens into something larger, and closes back into it (container transform) | Official [3][4] | Project card, or its quick preview, to page: `lib/shared-project.ts`. Dialog: `<Modal source>` **new** |
| The next project at the end of a project page grows into the top of its page. The colored end of a page becomes the panel of Contact, and its form the one there. "Back" returns both | Our choice, on the official container transform [3] | `lib/shared-project.ts`, `<NextProject>`, `<PageEnd>` **new** |
| A skill's form unfolds into the list of its projects, the badge of a certificate into its details. Both fold up again | Our choice, on the official container transform [3] | `<FormDialog>` **new** |
| A picture opens as itself: the viewer starts exactly on it, and returns to it | Official: this suits image galleries [3] | `<Modal source>` with a `frame` **new** |
| Sheet slides in from the edge it belongs to | Official [3] | `<Modal variant="sheet">`, and `compact="sheet"` below 600px |
| The More sheet grows out of its button | Our choice | `<Modal variant="sheet" source>` |
| A sheet can be swiped away. It follows the finger, keeps its speed and can be caught again | Swiping it away is official [9]. The rest is our choice | `<SheetDragHandle>` |
| A menu opens away from the edge it hangs on, out of its chip | Official [3] | `<MaterialSelect>` |
| The old page fades out before the new one fades in | Official [4] | `motion-runtime.tsx`, `held-page.tsx`, `app/globals.css` |
| Both move 12px in navigation order: sideways with the bar, up or down beside the rail | Our choice. Official has no direction [3][4] | The same |
| From project to project, the page comes in 32px from the side of the link. A code sample does the same from the side of its tab | Our choice. Official: what lies side by side slides without a fade [3] | The same, and `code-samples.tsx` |
| A dialog of the shell returns to its control before the page changes. One that belongs to the page fades away with it | Our choice | The same |
| The selection slides to the new destination and stretches on the way. It leaves 70ms before the page, so both are one movement | Our choice, on official springs. Its corners stay round on the way: the change of the corners could not be drawn without the page | `slideNavigationIndicator`, `INDICATOR_LEAD_MS` |
| The rail opens wider and pushes the page. The page has its new width at once and glides there, together with the rail and the header. The icons keep their place, the names fade in on their new side | Opening into the wide rail is official. How it moves is our choice, on official springs | `lib/rail.ts` **new** |
| The top bar has the page's color, and a surface of its own once the page scrolls | Official [10] | `styles/shell.css` |
| A theme spreads from its control. A palette blends all colors at the same time | Our choice | `runColorChange` |
| A photo turns and grows in on its card. Then its first color spreads out from it over the page. The next ones blend in | Our choice | `photo-colors.tsx` **new** |
| The navigation bar and the toolbar of a project page take turns: one leaves below the screen, the other comes up from there | Never both at once is official [15]. The motion is our choice | `app/globals.css` **new** |
| The large button of the toolbar grows in once the page's own button has left the screen. Until then the bar has the middle | Our choice | `project-toolbar.tsx` **new** |
| Toasts only move upward. A second one lifts the first | Our choice. Official is one at a time [11] | `useToast()` |
| Pressed: ripple and state layer | Official [7] | `touch-effects.ts`, `m3-state` |
| In the page, a finger has to rest for 80ms before that shows. A quicker tap shows it when the finger lifts. The bars answer at once | Android does the same wherever the content scrolls, after 100ms (`ViewConfiguration.getTapTimeout`). The 80ms are our choice | `touch-press.ts` **new** |
| Pressed button gets squarer corners, under a mouse and under a finger | Official [6] | `--press-corner` |
| Under a finger, what is pressed also gets a little smaller. From 130px height on, only its size answers | Our choice | `touch-effects.ts` |
| In a standard group, the pressed button gets wider and its neighbors narrower | Official [6]. It says 15% wider. Ours is 6px on each side that has a neighbor | `m3-group` **new** |
| In a connected group, only the pressed button changes its shape | Official [6] | `m3-connected` |
| The theme options and the skill types give way to each other all the same | Our choice | `m3-connected m3-group` |
| A shape changes when it is pressed, selected or hovered | Official [5] | `<MorphingShape>`, and for the forms on Skills and the widgets on Home `useTurningForms` **new** |
| A page arrives with the form of the page before, which turns into its own. A project page does it too | Our choice | `<StageForm>` **new** |
| The large form of a page turns while the page scrolls away from it: 80° over the first 700px. The one at the end turns by as much into its place, while it comes in | Our choice | `styles/stage.css`, `page-end.module.css` **new** |
| The loading screen on Home becomes the poster: its panel shrinks to the poster's, and the form that grew with the number goes to the place of the poster's form | Our choice, on the official container transform [3] and the loop of forms of the loading indicator [17] | `intro-art.tsx`, `styles/intro.css`, `introGateScript` **new** |
| Home's form turns all the time, once in 72 seconds. Every six seconds it swings on by 40° and becomes the next of four forms, and a press does the same at once | Our choice. A loop of forms that turn into each other is official for the loading indicator [17] | `poster-shape.tsx` **new** |
| A button stops it. Whoever has pressed it finds the form at rest on the way back, too | WCAG 2.2 asks for a way to stop what moves by itself for more than five seconds (2.2.2). Material's own site has such a switch, too | The same |
| The letters of the name change their color where the form lies behind them | Our choice | The same |
| Carousel: every item grows or shrinks into its next size while the row moves, and one is in front whenever it rests | Official [14] | `lib/carousel.ts` **new** |
| What an item of the carousel says waits until it is in front | Our choice | `styles/carousel.css` **new** |
| A picked palette: every form starts where it was, as large as it was. The picked one also turns by 60° | Our choice | `color-window.tsx` **new** |
| The words of a problem get their full color between 86% and 62% of the height of the screen. What was on the screen at the start has it already | Our choice. No word moves, and the paler color can be read too | `<FillingText>` **new** |
| The forms of the coding numbers grow from 30% and turn by 60°, 90ms one after the other | Our choice | `coding-profiles.module.css` **new** |
| Another filter: the row of the carousel comes in as a whole, from 92% of its size | Our choice | `project-carousel.tsx` **new** |
| Filtering: items that stay travel to their new place, up with the nearest to the top first, down all at once. The others grow in, or shrink and fade. All of them set off within 120ms. What is below the list moves along | Our choice | `useItemMotion` |
| A number that changes rolls over: up when it grows, down when it falls | Our choice | `<RollingText>` **new** |
| The search bar gets squarer corners while it is in use | Our choice | `.m3-search` |
| An empty list: once the items have faded, its shape morphs in and rests | Our choice | `<EmptyState>` |
| An icon turns into another, such as "copy" into a check, and back | Our choice | `<IconSwap>` **new**, `<IconButton done>` **new** |
| The large form that sends turns under the mouse, and becomes a circle around the loading indicator. The same circle becomes the shape that confirms the message. After a failure it has its own form again | Our choice | `contact-form.tsx` **new** |
| A field in use: its label moves up and a ring fades in. The example text comes when the label is out of its way | The label is official, the ring and the timing are our choice | `<TextField>` |
| An error fades in where the hint was. The hint keeps its room, so nothing moves | Our choice | `<TextField>` |
| Behind the icon of a profile link, a small shape shows only on hover, focus and press | Our choice | `contact-page.tsx` |
| A touch that turns into a scroll, or slides off, does nothing | Our choice | `touch-effects.ts` |
| Items rise 32px into place when they scroll in, once. Those that come in together follow each other, 35ms apart | Our choice | `data-reveal` **new** |
| A small shape morphs once when it is first seen, as soon as the page is at rest | Our choice | `<MorphingShape morphOnView>` **new** |
| Shapes in a list do that one after the other, 45ms apart | Our choice | The same, with `order` **new** |
| A wavy line beside the contents shows how far the reader is | The wavy progress indicator is official [12]. Moving it with the scroll is our choice | `<SectionNav progress>` **new** |
| A tile of color rises in, and its form opens with it: from 40% of its size, on the same spring. Once | Our choice | `<ColorTile>`, `portfolio/styles/tiles.css` |
| The form of a tile turns 24° while a mouse is over the tile. The tile stays as it is, because nothing opens | Our choice | The same |
| The path of the roadmap draws itself once when it is first seen: a wave up to the current stage, and a plain line from there | The wavy line is official [12]. It says where the learning is, not how much is done. Our choice | `learning-roadmap.tsx`, with `data-seen` |
| A tile of the roadmap opens in place, on the default spatial spring | Our choice | `learning-roadmap.module.css`, `<details>` |
| On Home, the tools pass by in three rows, the middle one the other way: six seconds for each name. They rest while nobody sees them, after a press on the button, and with reduced motion | Our choice. The button is a must: it goes on for longer than five seconds | `<MovingTools>` **new** |
| On Contact, a topic turns its button and the large form into the same form, and gives the panel other colors. The form springs, the color does not | Our choice, on the official shape change of what is picked | `contact-topic.tsx` **new** |
| On Home, the wave of LeetCode draws itself once, one level after the other, 120ms apart | The wavy line is official [12]. Drawing it once is our choice | `styles/widgets.css`, with `data-seen` **new** |
| The hands of the clock swing from twelve to the time when they are first seen. From then on they go forward with every minute, also past twelve | Our choice | `clock-widget.tsx` **new** |
| The two wide widgets change their corners under the mouse: the round one gets squarer, the square one rounder | Our choice, on the official shape change under a mouse [5] | `styles/widgets.css` **new** |
| The months of the year on GitHub grow in one after the other, 45ms apart. The days below them come in as one wave, week by week. Both once | Our choice | `github-year.module.css`, with `data-seen` **new**, `contribution-chart.tsx` |
| A ring grows around the day under the mouse, under a finger or of the arrow keys. Its tooltip follows it from day to day | Our choice | `contribution-chart.tsx` **new** |
| A link to a document gets rounder. A document without a link stays still | Our choice | `achievements-page.module.css` |
| Swiping between pictures is the browser's own scrolling | Our choice | `project-pictures.tsx` |
| The arrow on the panel of the next project moves 4px to its side, and 10px under a press | Our choice | `project-stage.module.css` |
| A shape leans up to 6px toward the mouse, the large form of a page up to 12px, that of Home up to 20px | Our choice | `data-lean` **new** for any shape |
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
- **Anything but `transform` and `opacity` while a page comes in.** Only those two go on when the page itself is busy. The indicator is two pills now, one clipping the other, because a pill that is stretched has no round ends.
- **Laying out a part when it scrolls in.** On a slow phone each one took two or three frames, 13% of all frames on Projects. Parts with `data-later` are laid out ahead, one at a time, while nobody touches the page (`lib/page-arrival.ts`).
- **`content-visibility: auto` on something that was laid out already.** After a jump, such as with the End key or a link to a section, it is empty for one frame. That is a flash, and it counts as a layout shift: up to 0.99 in 36 of 48 windows. What was laid out stays, then. And a part that waits keeps `contain: paint` for good: losing it counts as a shift too, although nothing moves (0.27 to 0.92 after every page change).
- **`requestIdleCallback` without a limit.** After a touch Chrome may report no idle time for more than six seconds.
- **A dialog over a long page.** With `showModal()` the browser works out the styles of the whole page again. What is not on the screen rests until the dialog closes (`restBehind`). `showDialog` does it for every dialog, and `source.from()` already at the press: measuring once the dialog is in the document lays out the page a second time.
- **Making a dialog at the tap.** What is always the same, like the More sheet, gets `<Modal prepared>`: React makes its content while nothing else happens. And a list draws only the item that was pressed again (`memo`), not all 50.
- **An inherited value that a jump turns on**, such as `--skipped-sections` with `:target`. Every tap on a section restyled the whole page: 510 elements. Once everything is laid out it stays off (`data-laid-out`).
- **Laying out a whole page before it moves in.** The screen stands still that long. During a page change only the first screen is laid out, and what has `data-later` waits. Give each such part its measured height (`contain-intrinsic-block-size`), or the page changes its length.
- **Setting a state of React while a new page comes in, even to the value it has.** The link that was tapped loses its focus just then, and the bottom bar took every change of focus as news. The list of projects set its filters again although its address had none. React then does everything else of the new page in the same go, and the screen stands still for it: 165 ms instead of 94 on the way to a project, 167 instead of 88 on the way back. Set a state only when it changes (`mobile-bottom-bar.tsx`, `project-catalog.tsx`).
- **A weight of a font that the page has not used yet.** Its first use takes a slow phone 7 to 10 ms. On a first screen, stay with those that are there anyway: 400, 600, 650 and 750 for text, 550 and 750 for headings.
- **Many sizes of one font at once.** The twelve numbers of the months in twelve sizes take about 30 ms. So the months are a part of their own (`data-later`) and never come in one go with the section around them. Rounding the sizes to steps of 5px gained nothing.
- **`content-visibility` on something that shares its rows with others** (`subgrid`). What is skipped has no rows to share, and the cards beside it fall apart. The same goes for a part that may be on the first screen: it is missing for one frame, and that counts as a layout shift.
- **Work at the moment a finger lands.** Most touches on a page begin a scroll. Showing a press took 20 ms and taking it back another 20, right where the scroll starts.
- **A sign that the site's font does not have**, such as ⌘ or ↵. The phone looks for it in all of its other fonts: 170 ms, more than half of what the More sheet needed to open. `<KeyText>` draws both.
- **Measuring something that is hidden.** The navigation in the header asked for its width on phones too, where it is not shown. The browser had to lay out the whole new page for that answer.
- **`Intl.DateTimeFormat`** for a place without summer time. Making the three formatters of the clock took 120 ms.
- **A page-wide `:has()` with something inside it**, such as `html:has(…) .bar`. Every press and every hover then restyles all parts named in any such rule: 85 elements, twice per tap. Let the parent set an inherited value, or let a script put a mark on the root or on the part itself. `html:has(…)` alone is fine.
- **An inherited value that changes on the root**, or reading a size right after changing the root. Either restyles all 700 to 900 elements, about 200 ms on a slow phone. Every `--name` is inherited unless `@property` says `inherits: false`. Then give it to the few parts that need it, as `--card-room` does.
- **A clip over the whole page.** Every frame draws the page again. The theme circle takes 380ms, not the 500ms of the default spring.
- **A scroll timeline on many items.** Every waiting item is restyled on every frame. Reveals dropped 23% of their frames that way, and 6% when they run on time.
- **Turning an element that has a `clip-path`.** It needs a layer and a mask of its own, and all that is painted after it gets more layers: 22 instead of 5 on Home. Turn the points of the outline. The poster on Home turns its form all the same. There is only one, and only the few words and buttons of the poster are painted after it: 7 more layers on a computer and 5 on a phone. `will-change` makes them before anything moves, and it misses no frames.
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
- **Something that moves away while the page scrolls.** The toolbar on project pages folded up at first, which Material suggests. That cost about one frame each time (0.5 to 1.1% of them, against 0.0%), so it stays where it is.
- **A layer that is made when something starts to move.** That costs a frame, most of all in the middle of scrolling. `will-change` makes it before.
- **Preparing something large while a page comes in.** The carousel works out its sizes once it is seen and nothing else moves. Until then the stylesheet shows the same picture.
- **A calculation of more than 50 ms.** Finding the colors of a photo stopped the page for 0.6 seconds on a slow phone. In a web worker it stops nothing.
- **Asking the browser once per item**, with `getAnimations()` or by reading a token. Each question makes it work out the styles again. Keep your own list, and read a token once, as `playMotion` does.

## What delays the first picture

Also measured here, on a processor that is really 4 times slower, with 1.6 Mbps.

- **A size container** (`container-type`), or `cqi` and its relatives, on something that is there when a page opens. Chrome then lays out the whole page as soon as the HTML is complete, before the fonts are there, and once more with them: 100 to 300 ms on the pages with a colored panel. Sizes come from `--page-width` instead.
- **Many small parts just below the first screen.** Chrome lays out about a screen and a half more than can be seen. The wall of skills has about 60 forms, each with its own outline and size: 300 ms. All groups but the first have `next-frame` now. The six widgets on Home took about 70 of the 166 ms that the first layout of the page needed, and have it too. They have it at every width: on a computer they held up the first picture of the loader by three frames.
- **Reading a style before the first paint** (`getComputedStyle`), such as the name of a font. It makes the browser lay out the page to answer. `document.fonts` knows the names without that. What the first paint does not need waits for it: `requestAnimationFrame`, then `setTimeout`.
- **Scripts in a server component.** They are in the HTML, and all of their text is in the page's data once more: 7 KB, zipped. `<StartScripts>` is a client component whose text the build leaves out of the browser's files.
- **One more stylesheet.** The first paint waits for all of them. Every page has two, and it should stay that way: the one of all pages (`app/globals.css`) and its own. The build cuts the first one in two, on every page, as soon as it has more than about 111,000 characters. That has happened twice, and it has 110,400 now. So what one page needs comes with that page: Home's own is made of four files in `styles/`, imported in `home-page.tsx`, and the text field, the menu and the loading indicator bring theirs along. A file that two pages import becomes a third stylesheet for both, so the tiles are in the first one. The build never joins the global styles with a CSS module that a second part loads by itself. A single helper, imported from the color picker by the card for photos, was enough to split the first file on every page. So a helper that two parts share lives in `lib/`. To check, count the `rel="stylesheet"` links in the HTML of a build, as the responsive suite does.
- **Code for something that only a few open**, such as the card for a photo. `lazy()` loads it, and whatever leads there asks for it ahead.

The browser never says why it lays out a page. A recording with the category `disabled-by-default-devtools.timeline` shows each layout with its time and size.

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
- What stays in the layout on every page and is not fixed, such as the footer, gets the path as its `key`. Otherwise it counts as something that jumped (CLS).

Before you change `motion-runtime.tsx`:

- On "back", a browser scrolls the old page first. So the scroll of an entry that is left belongs to the script, and that of the page that is here to the browser (`history.scrollRestoration`, one setting per entry).
- The place on a page is a part of it (a project card or a section) and its height on the screen, not only a distance from the top (`lib/page-place.ts`). Sections that nobody has seen yet have a guessed height, so the distance alone was up to 1212px wrong. The page is put right in the same frame in which such a section gets its real height.
- React draws a "back" in one piece, and throws the page away if it has to wait. So the event is stopped and sent again a moment later. If the new page is just coming in, Next.js needs it at once.
- A link within the page makes an entry that Next.js does not know. "Back" to it changed the address but not the page, so `bootstrap-scripts.ts` gives it the state of the entry before.
- Firefox forgets a `history.back()` in the same millisecond as a new entry. A page cannot prevent that.

### A card that becomes a page

`{...projectPart(slug, "panel")}`, and the same for `"shape"`, `"picture"` and `"title"`: on the card, in its quick preview and on the page. `lib/shared-project.ts` and `app/globals.css` do the rest, in both directions.

The panel of the next project has the same four marks, so it grows into its page like a card. `{...contactPart(…)}` marks the end of a page and the panel of Contact in the same way.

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
- A small source, such as a skill, is gone while it is the dialog (`data-away` in `skills-explorer.module.css`). Otherwise there are two of it.
- When what was pressed is a form and not a box, set `opener.forms` to the form it has now and the one it returns to. The dialog unfolds out of the first and closes into the second.
- `from(pressed, home)` returns to another place than it came from, such as the search button in the header.
- Always pass `open`. Without it there is no closing motion.
- Just after opening, a dialog ignores the second half of a double click or double tap (`lib/show-dialog.ts`). Otherwise that presses what has just appeared under the pointer. Open a `<dialog>` of your own with `showDialog`, and give it `onClickCapture={ignoreEcho}`.
- Safari and Firefox take a closed dialog away at once, so other dialogs have no closing motion there. One with `source` stays drawn until it is back. Put its `<Modal>` outside any section that clips its content.

### The colored panel of a page

```tsx
<PageHeader page="skills" title={…} text={…} icon="layers" form="clover8" change="flower" />
<Stage page="lost" mark="404" form="softBurst" change="flower">…</Stage>
```

- The form is so large that the edge of the panel cuts it off. It leans toward the mouse, turns into `change` under it or for a moment after a tap, and turns with the scroll. The icon or the letters on it stay still.
- `<PageHeader>` waits until all of its words are there, because they stand at the bottom. When they start at the top, use `<Stage growing>`: then the first ones are there at once. A form at the bottom of such a panel waits for the end of it, or it would move down with every line.
- `--stage-unit` is a hundredth of the room for the words. Everything on the panel follows it.
- **A project page** has `<ProjectStage>` instead. The name comes in the lines and the size in which it is largest (`fitName` in `lib/name-lines.ts`). Both follow from the widths of the letters, once for wide and once for narrow windows, so they are in the HTML and nothing moves when the typeface arrives.
- **The end of a page** has the two colors that the page begins with. A new page gets an entry in `pageEnds` (`components/site-footer.tsx`): the pair of colors, a form, and the one it turns into. The page needs the outline of that form in its `<FormOutlines>`. Without an entry a page ends with the quiet footer. Contact, the project pages and the 404 page do: Contact is where the end leads to, and a project ends with the next one.
- A letter's box is higher than the letter. With letters as large as these it lies over what stands above them and takes its presses, so that gets a higher `z-index`.
- `public/offline.html` is a copy of the 404 page with a few lines of script of its own, because without a connection it can load nothing. Change both together, and raise `CACHE_VERSION` in `public/sw.js`. A test compares them.

### Forms that turn into each other

- Two outlines can turn into each other when both have the same number of points on the same rays from the middle. `shapeChange(from, to)` gives such a pair for any two of the 35 forms, and the browser finds everything between.
- Working out a pair takes 10 to 20 ms on a slow phone. For a large form that will probably turn, `prepareTurn(own, other)` does it a second after the page has arrived. Otherwise the first turn loses its first frame.
- At rest a form has its exact outline, from one hidden `<svg>` for the whole page (`<FormOutlines>`). While it changes it is a polygon, and nobody sees the difference in motion.
- `turnInto(element, own, other)` and `turnBack(…)`: pressed again halfway, it goes on from what is on the screen. With reduced motion it does nothing.
- For a mouse, listen to `pointermove` and look whether the mouse has moved. With `pointerenter`, forms also change that only scroll past under it.

### A carousel

- The list is an ordinary row that scrolls and snaps, with items of one size. Without scripts and with reduced motion that is all, as Material asks for.
- `mountCarousel(list, onChange)` works out how everything stands for each place where the row can rest. A scroll timeline goes through these looks, so there is no script per frame and no layout. No item changes its real size: two boxes that move against each other cut it off.
- The large item is a poster, the others are strips of color with a name and a small form. A press on a strip brings it to the front, and the next press opens its page. To go straight to an item, or to return to one, call `bringToFront`.
- Two buttons and the arrow keys move the row, and a screen reader hears what came to the front.

### The toolbar of a project page

- Below 600px only. `data-page-toolbar` takes the navigation bar away: Material never shows both.
- The large button is the same action as the one with words at the top of the page, so only one of them is on the screen. An `IntersectionObserver` sets `data-docked` on the element itself: drawing the toolbar again with React would cost a frame.

### Colors from a photo

- The window for the colors reads the photo and sends `portfolio:photo-colors` with a small picture and up to four palettes. The card listens for that, wherever the visitor is.
- The card stands over the page and blocks nothing, so every color can be tried on the whole site. While it is open, the end of the page and the messages stay clear of it (`data-card-room`).
- The photo is read with `createImageBitmap`, made small and thrown away. It is in no request, no address and no storage.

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

### The poster on Home

- The name is there twice: once on the color, and once in the form, in the color of the panel. The form turns, and the second name turns back at the same speed, so both stay in one place. Where the form is, one sees the second one. The outline cuts it off, no script does.
- Three things move the form, each on a property of its own, so none waits for another: the endless turn (`transform`, CSS), the swing with the change of form (`rotate` and `clip-path`, `playMotion`) and the lean (`translate`). The words in it do the opposite of each: `.poster-still` for the first two, `data-lean-hold` for the last.
- A form has to turn around its own middle, `50% 50.99%`, not around that of its box. The four forms are made to fit into one circle, so none sticks out while it turns (`shapesInTurn`).
- Firefox stretches an outline from an `<svg>` over everything in the element, also over what reaches out of it. So the form has `overflow: clip`.
- It rests while it is off the screen, in a hidden tab, with reduced motion and after a press on the button.
- There are three layouts: words beside the form, words above it (phones, and windows that are tall enough), and a phone held sideways. All sizes come from the width of the window, in `styles/poster.css`: the letters are 2.556 times as wide as their font size.
- The words are never on the form, the buttons are on the first screen, and the two names are one. The responsive suite checks all three, also in nearly square and in zoomed windows.
- Whatever stands above the form is no wider than its contents. Otherwise it takes the press that is meant for the form.
- To change the forms, change `POSTER_FORMS` in `lib/home-forms.ts`.

### A form that goes on to a third one

`turnInto` and `turnBack` know two forms, and halfway they turn back from what is on the screen. On Contact one can pick the next topic before the form has arrived. `shapeFrom` then puts the outline that is on the screen and the next form on the same rays, so it goes on from where it is and never jumps.

### The widgets on Home

- Each one is an item of a list with a form, one number and one place it leads to (`components/home/widgets.tsx`). Without its number a widget is not there, and the rest closes up.
- Everything in a widget is measured in `--u`, a hundredth of its width. So they look the same at every size, and only small words have a smallest size of 12 to 15px.
- For a form that turns into another one, add `change` to its `<MaterialForm>`. `<TurningForms>` around them does the rest.

### A list that is filtered

```tsx
const { root, remember } = useItemMotion<HTMLDivElement>();
const change = (next) => { remember(); setFilters(next); };
<div ref={root}>{items.map((item) => <article data-motion-item hidden={!shown(item)} …>)}</div>
```

- All items stay in the page and only switch `hidden`. Call `remember` right before the change.
- A change halfway starts from what is on the screen, so quick filtering never waits in line.
- An item keeps its old size at the first moment and grows or shrinks on the way.
- The box with `root` is positioned and holds its margins in: a grid, or `display: flow-root`. Otherwise it moves when its first group is hidden.
- A leaving item is outside the layout. If it takes its rows from the grid (`subgrid`), give it rows of its own for `[data-leaving]`.
- A heading between the items is an item too. Then it travels with them.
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
- `data-shape-scope` on a row or card: the shape inside answers to hover, focus and press anywhere on it. When the card opens nothing, that is all it does: no lift, no ripple, no hand cursor.
- A shape without that mark stands still.
- Every `--shape-polygon-*` in `styles/shapes.css` starts at the top. If one starts elsewhere, it turns and shrinks to half its size on the way to the others. A test checks it.
- `<MorphingShape plain>` for small shapes in a long list. They change with CSS alone. With `morphOnView="return"` and `order={index}` they morph once, one after the other.
- `<SectionNav>`: a pressed link is marked at once and stays marked on the way to its section and while the page rests there. When the page goes anywhere else, whatever scrolls it, the mark follows again.
- `<SectionNav progress>`: the line ends beside the link of the section that is being read. The browser moves it. Without scroll timelines, or with reduced motion, there is no line.

### Mouse only

- `data-lean` on the still box around a shape: the shape glides up to 6px toward the mouse. Words on it are a second child with `data-lean-still`, and stay where they are. A rule that switches a transition off for the whole shape also stops the glide, and it jumps from place to place: name only the property that must not move by itself. The number is the way from one side to the other: `data-lean="6"` for a screenshot is up to 3px, `data-lean="24"` for the form of a page up to 12px. When not the first child should lean, mark the one that does with `data-lean-part`, and what must stay in place inside it with `data-lean-hold`.
- `<span data-light />` as the last child of a large card with its own background. The light lies under the content and takes the place of the even hover tint: both together left small text with too little contrast.
- Both stop when the element leaves the screen, on scroll, on Tab, in a hidden tab and with reduced motion.

## Every effect, page by page

This is the complete list. An effect that is not in it is a mistake, or belongs in here.

| Page | Standout | Answers to a mouse, a finger or a key | By itself, or with the scroll |
| --- | --- | --- | --- |
| Every page | The selection slides to its new place, and the page follows in the same direction. The form of the last page turns into that of the new one | Ripple and state layer. A pressed control changes its corners, under a finger also its size. The logo changes its shape. The best match of the search is one large tile, and its form turns when it is chosen. The window for the colors: the palette that is picked grows, and its color spreads from it over the whole page. Search, More, colors and shortcuts open out of their button and return to it. The theme options give way. A theme spreads from its control, a palette blends in, the color of a photo spreads from the photo. Sheets follow the finger. Toasts go up. At the end of six pages: the form leans, changes and becomes the one of Contact | The header gets its surface. The large forms at the top and at the end turn with the scroll |
| Home | The form of the poster: it turns, becomes another one every few seconds, and colors the letters of the name on its way | The form leans, and changes when it is pressed. The arrow of the main button. The forms and the corners of the widgets. The carousel: a strip opens into a poster as the row moves, and its small form grows into the large one with the picture. The poster in front: its form and the picture in it turn as one. It opens into its page. The shape on the building banner. The second layer of the statement. The 3D pass opens out of its button | The form of the poster. The hands of the clock, and the wave of LeetCode, once. What is below the first screen rises in, once. The tools pass by, until they are stopped |
| Projects | Filtering: cards travel, grow in and shrink away as one group | The form leans and changes. A poster: its form and the picture in it turn as one. The small cards: shape, picture, light and shadow. A poster opens into its page: its color becomes the panel and its picture goes to its place there. The forms of concepts that have a page. The search bar and the chips. The menu opens out of its chip, the preview out of its card or row | The count rolls after a filter. The shape of the empty list, once |
| Project page | The card becomes the panel at the top, and returns. So does the panel of the next project | On a phone, the toolbar: its large button grows in when the one on the page has left. The form leans and changes. Pictures open out of their place and can be swiped. The next project: its form and the arrow | The problem: its words get their full color one after the other while they are read, once. The mark and the wavy line beside the contents. The feature icons, once |
| About | How I build: the button that is picked grows from a circle into a form, and the name and the color of the panel change with it | The desk at the top: it turns with a drag, leans under a mouse, and a thing on it hops and shows its name. Without the desk, the form leans and changes. The forms of the tiles turn under a mouse | The desk grows out of the form, once, when the page has come to rest. All tiles and the learning rows rise in, once. The milestones also open their forms |
| Skills | A skill's form unfolds into the list of its projects, and folds up into it again | The form at the top leans and changes. A skill with a project turns into another form. Filtering: skills and headings travel, grow in and shrink away. The skill types give way. A tile of the roadmap opens. Code samples come from the side of their tab. "Copy" becomes a check | The count rolls after a filter. The tiles of the roadmap rise in and its path draws itself, once |
| Achievements | LeetCode: a form for each level, as large as what was solved in it. They grow one after the other, once | The form at the top leans and changes. The forms of the tiles and of the platforms turn under a mouse. A badge turns into another form, unfolds into its certificate and folds up again. The ring around a day and its tooltip. Links to a document get round. "Copy" becomes a check | The tiles rise in and their forms open, once. The months of the year grow in one after the other, and the days come in as one wave, once. The mark of the section links |
| Contact | The large form that sends becomes the loading indicator, then the shape that confirms the message, or the button again | The form at the top leans and changes. A blank gets less round while it is in use. Errors fade in. A topic changes its button, the large form and the colors of the panel. "Copy" becomes a check. The shapes behind the icons of the profile links | Nothing |
| Resume | None | The form at the top leans and changes. The buttons. The form of a project turns, because its tile opens the project. Paper stays the same | Nothing |
| 404, offline | The form leans toward the mouse and turns into a flower under it or under a finger | The buttons only | On the 404 page the form turns with the scroll |

Taken out at the end, because something beside them already gives the answer: the arrow on project cards, the badge on pictures that grew, the arrow on document links, and the change of the large shape on Home under a passing mouse. Folding the toolbar while the page scrolls cost frames.

## Checks for every prompt

- Mouse, touch, keyboard, reduced motion, rapid input, back and forward, at 390, 768 and 1440px.
- `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:responsive`.
- Frames, LCP, CLS and long tasks against the build before, in alternating order on the same computer.
- A check in the browser must not depend on how fast the computer is. Wait for the state you need, not for a time. After a page change that is: the heading has the focus, and `data-route-transition` is gone from the root.
- A guard against a second click compares `event.timeStamp`, not the time at which its turn came. On a slow phone the two are far apart.
- Whether it was a finger is told by `pointerdown`, not by the click. After a tap, Safari says that a mouse made the click, and it counts every tap as the first. The suite runs in Chrome, so its checks with a finger use `tapsAsInSafari`.
- Safari's engine in Playwright draws without the graphics card on Windows, and then crashes in page changes. Safari does not. Start it with `ignoreDefaultArgs: ["--disable-accelerated-compositing"]`. It also draws every weight of a font thin, in the right width.
- Chrome counts only what moves by 3px or more. A check that something stays where it is compares its place before and after.
- Words are not equally wide everywhere. On Linux, so also on GitHub, Chrome draws letters in whole pixels on a screen of normal density. If a check fails only there, first ask whether visitors on Linux see it too.
- Measure a swipe with real touch events. `Input.synthesizeScrollGesture` with the source "touch" scrolls nothing in headless Chromium, so it always reports a perfect result. Count only the frames in which the page scrolls: at rest, Chromium also counts frames without anything new to show.
- Measure a press with raw mouse events (`mouse.down`, `mouse.up`). Playwright's `click()` first runs checks inside the page, and at a quarter of the speed those cost more than the page.
- The counter for lost frames can report some for `clip-path` right after a page change although a film shows none. If only the counter complains, film it.
- Look for layout shifts after page changes and jumps too, not only while a page opens. `tests/responsive.mjs` does both on phones.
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
14. https://m3.material.io/components/carousel/specs and https://m3.material.io/components/carousel/guidelines
15. https://m3.material.io/components/toolbars/guidelines
16. https://m3.material.io/styles/color/dynamic/user-generated-source
17. https://m3.material.io/components/loading-indicator/guidelines
