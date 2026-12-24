# Real-Device Test Sheet (iOS Safari & Android Chrome)

Run this ordered checklist against the deployed preview (for example `https://meet-material-portfolio.vercel.app`) on:
1. **Real iPhone (iOS Safari)** — portrait + landscape, notch / Dynamic Island + Safari bottom address bar.
2. **Real Android Phone (Android Chrome)** — portrait + landscape, gesture navigation bar + vibration hardware.

Record **Pass / Fail** and attach or name a **Screenshot** for each row.

---

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 1 | `/` (fresh private/incognito tab) | **Loader & first second:** Opening shape morphs smoothly without double/ghost SVG outline; progress % climbs smoothly up to `100%` without layout jitter; overlay exits cleanly within ~1.5s; tapping **Skip intro** immediately exits; no flash of unstyled content. | | | |
| 2 | `/` -> `/projects` -> `/about` -> `/achievements` | **Tab switching & page transition:** Tap bottom bar tabs (`Home`, `Projects`, `About`, `Achievements`). Active pill indicator slides cleanly; page transition settles smoothly without horizontal jump or stuck `pointer-events`. | | | |
| 3 | `/projects` and `/skills` | **Filter sheets (open, drag, apply, clear):** Tap **Filters** (`>= 48px` target). Sheet opens cleanly; toggle a category/status chip; tap **Show N results** and verify filtered count updates; reopen sheet, tap **Clear all**, then drag down from the top pill handle (`[data-filter-drag-handle]`) to swipe-dismiss cleanly. | | | |
| 4 | `/` (`#selected-projects`) & `/projects` | **Scroll over card vs tap:** Place finger directly on a project card or link, scroll vertically up/down 30–80px, and lift finger: card ripple cancels cleanly and page **must NOT navigate**. Then do a clean short tap on a project card: ripple expands from touch point, corners morph briefly, and navigation succeeds. | | | |
| 5 | `/contact` & **Search** (`More` -> `Command Palette`) | **On-screen keyboard:** Tap `/contact` Name/Message inputs and **Command Palette** search box: OS soft keyboard slides up without hiding the focused input, bottom bar/dialog doesn't overlap the cursor, `16px+` input font prevents unintended iOS auto-zoom, and page closes keyboard cleanly. | | | |
| 6 | `/`, `/projects`, `/achievements`, `/contact` | **Safe areas & bottom bar:** Scroll to the very bottom of every page and open `More` sheet / `Filters` sheet. Confirm bottom bar clears the iOS Home Indicator / Android gesture bar (`env(safe-area-inset-bottom)`), respects left/right notch safe areas in landscape, and never covers footer buttons (`Copy email`, `View Resume`, submit button). | | | |
| 7 | `/` & `/projects` (rotate phone sideways) | **Landscape orientation:** Rotate phone to landscape (`>= 600px` wide short window): compact navigation adapts cleanly to the side navigation rail (`>= 64px` wide) or switches cleanly; modals/sheets (`More`, `Filters`, `3D Pass`) remain scrollable inside viewport height with no clipped close buttons. | | | |
| 8 | `/`, `/projects/repograde` | **Share preview (OpenGraph):** Paste live links into iMessage / WhatsApp / Slack / LinkedIn previewer: verify title, description, canonical `https://meet-material-portfolio.vercel.app` origin, and `/opengraph-image` card render cleanly. | | | |
| 9 | `/` (installed PWA -> Airplane mode) | **PWA install & offline reload:** Use Safari *Share -> Add to Home Screen* or Chrome *Install App*; launch standalone window (`More -> Install App` when offered on Android), toggle Airplane Mode / Offline, reload `/` (loads cached shell `200`) and visit an unvisited detail URL like `/projects/wanderstay` (displays `/offline.html` *"You're offline"* recovery page with working *Try again*, *Home* & *Projects* buttons). | | | |
| 10 | `/` -> `More` sheet, `Shortcuts (?)`, `Command Palette` | **Sound & Haptic toggles:** Open `More` sheet (`More` tab) and check both switches (**Tactile sound**, **Haptic feedback**) — confirm both default **Off**. Turn **Tactile sound** On and tap tabs/chips (subtle ticks). Turn **Haptic feedback** On: **Android Chrome** gives gentle 5–10ms vibrations on tab switch, toggle, sheet snap, and *Copy* actions (never on scroll); **iOS Safari** degrades gracefully with **zero errors or freezes**; both switches stay synced with **Shortcuts -> Settings** & **Command Palette** actions and persist across reload. | | | |
| 11 | `/achievements` (Light & Dark, Default + Seed palettes) | **LeetCode & GitHub panels + scrollers:** Toggle **Light** and **Dark** theme and a seed palette (`More -> Appearance`). Confirm Easy/Med/Hard labels, counts, percentages, the ring, the bars and the selected segment are crisply readable; swipe horizontally across the section row & **GitHub Heatmap** (`starts scrolled to most recent weeks`, shows left fade where earlier weeks live, keeps the scroll hint above it, no ugly native scrollbar, page itself never pans horizontally). | | | |

---

## Motion (branch `m3e-motion`)

Run these on the preview of the branch, not on the live site: https://material-expressive-3-git-m3e-motion-meet-kapadia-s-projects.vercel.app. It asks for your Vercel login once, so sign in on each phone first.

The motions were tested on a computer, in Chrome and in the engines of Safari and Firefox, with simulated touch. What only a real phone can show is how they feel, and rows 15, 17 and 21 most of all. If a row fails, copy it to "Phone problems to fix first" in `M3E_MOTION.md`.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 12 | `/` | **Hero shape:** Press and hold "Make it thoughtful.": the outline changes at once. Let go: it keeps a new shape. Tap again: it has the first one back. Scroll down slowly and up again: it turns and changes its outline, and the words do not turn with it. *Before iOS 26 it stands still while you scroll.* | | | |
| 13 | `/` | **Scrolling down, first slowly, then with a hard flick:** Everything below the first screen rises into place once. Nothing is ever blank. The shapes behind the numbers change once, and the numbers are right from the start. Scroll up and down again: nothing plays a second time. | | | |
| 14 | Bottom bar, on any page | **Page change:** The selection leaves first, then the page follows in the same direction. Tap two tabs quickly: the last one wins. The bar itself never moves. | | | |
| 15 | `/projects` -> a card -> back | **Card to page:** Tap a card. It grows into the panel at the top of its page. **On the iPhone, watch that the page does not load again** (a white flash). Go back with the button, then once more with a swipe from the edge: the list is where you left it, the card returns to its place, and nothing plays twice. | | | |
| 16 | `/projects` | **Filtering:** Open **Filters**, choose a status, show the results. Then tap **Clear filters** on the page, and do the same a few times quickly. The cards travel, grow in and shrink away. In the end nothing overlaps and the number of results is right. | | | |
| 17 | `/projects` (**Filters**) and **More** | **Sheets by finger:** Pull a sheet down a little and let go: it springs back. Throw it down: it leaves with your speed. Throw it again and catch it on its way: it stays under your finger and can be pushed back up. After it has closed, the first tap on the page works. | | | |
| 18 | `/projects/repograde` | **Project page:** While you scroll, the row of sections marks the one you are reading. Tap a section: it goes straight there. Tap a screenshot: it opens out of its place, follows your swipe, and returns when you close it. At the end, tap the next project: its page comes from that side. | | | |
| 19 | `/about` | **Timeline:** Scroll down slowly. The line fills, and each shape grows from a ring into its full form when the line reaches it, the current entry most of all. Scroll up: it goes back. *Before iOS 26 the whole line is filled from the start.* | | | |
| 20 | `/skills` | **Skill chips:** Tap **TypeScript**: the chip grows into the list of its projects. Close it: the list returns to the same chip. Double-tap a chip: the list opens and stays open, and no project opens by itself. | | | |
| 21 | `/achievements` | **Ring and calendar:** The ring grows once, part after part. Tap **Easy**, **Medium**, **Hard** and **All**: ring, bars and number move together, and **the bottom bar stays where it is**. Scroll to the calendar: it comes in as one wave. Tap a day: it is marked and its text shows. | | | |
| 22 | `/contact` | **Form:** Tap a field: its label moves up, a ring shows which field is in use, and nothing else moves. Tap **Send Message** with empty fields: the errors fade in, and the form does not move, also with the keyboard open. *Only if you want to send yourself a real message:* the button closes to a circle and becomes the check mark. Then see if the message has arrived. | | | |
| 23 | **More** -> theme and palette | **Theme and palette:** A theme spreads from its button, and its neighbors give way while you press it. A palette blends in, all colors at the same time. | | | |
| 24 | `/about`, at the top | **Messages:** Open the search, type "sound" and tap **Toggle tactile sound effects**. Open the search again and tap it once more within seven seconds: the second message lifts the first one. Do it twice more: no message is there twice, and the sound is off again. | | | |
| 25 | Rows 14 to 17 again, with less motion | **Reduced motion:** iPhone: *Settings -> Accessibility -> Motion -> Reduce Motion*. Android: *Settings -> Accessibility -> Remove animations* (on some phones one level deeper, under color and motion or vision). Everything still works, but only fades or changes at once. Nothing slides, grows or turns. | | | |
| 26 | `/nothing-here`, and offline (row 9) | **Message pages:** Press the large shape: it is a clover for as long as you press. The "404" and the icon do not move. | | | |

---

## Color (branch `m3e-color`)

Run these on the preview of this branch. It exists once the branch is on GitHub.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 27 | `/projects`, in light and in dark | **Project colors:** Every card has its own color, and it suits the picture on it. Tap a card: the same color stays all the way to the top of its page. Go to the end of the page: the next project has its own color too. Every text is easy to read, also outdoors. | | | |
| 28 | `/contact` | **Fields:** The boxes have round corners and no line, and you can still see at once where to tap. Tap **Send Message** with empty fields: the wrong ones turn light red and are easy to tell from the others. | | | |
| 29 | `/` (the filters above the projects) | **Chips:** Press and hold a filter: its corners get squarer. Let go: it is selected and round. | | | |

---

## Typeface (branch `m3e-type`)

Run this on the preview of this branch: https://material-expressive-3-git-m3e-type-meet-kapadia-s-projects.vercel.app. It asks for your Vercel login once, so sign in on each phone first. How the letters are drawn on an iPhone could not be tried on a Windows computer.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 30 | `/` (fresh private/incognito tab), then `/about` and `/achievements` | **Round headings:** Titles, headings and large numbers have round letter ends, the small text does not. The titles of the pages are clearly bolder than the headings below them. Nothing moves when the letters appear, and no word is cut off at the edge. Turn the phone sideways: the same. | | | |
