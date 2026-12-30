# Real-Device Test Sheet (iOS Safari & Android Chrome)

Run this ordered checklist on the live site, https://meet-material-portfolio.vercel.app, on:
1. **Real iPhone (iOS Safari)** — portrait + landscape, notch / Dynamic Island + Safari bottom address bar.
2. **Real Android Phone (Android Chrome)** — portrait + landscape, gesture navigation bar + vibration hardware.

Record **Pass / Fail** and attach or name a **Screenshot** for each row.

Everything below is on the live site, so no preview and no login is needed. Only rows 51 and 52 at the end are not there yet. Rows 12, 13, 20 and 26 describe pages as they were before. Leave them out: rows 37, 39, 32 and 31 take their place.

---

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 1 | `/` (fresh private/incognito tab) | **Loader & first second:** The number counts from 1 to 100 without jumping sideways. The form behind it grows, turns and becomes a clover, a sun and a cookie, and the digits change their color where it lies behind them. At 100 the purple shrinks to the poster and the form goes to its place, without a jump when "Meet." appears. All of it takes about 2 seconds. **Skip intro** ends it at once. Try it sideways, too. | | | |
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

## Motion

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
| 19 | `/about`, `/achievements` | **Color tiles:** Scroll down slowly. Each tile rises into place and its shape opens with it, once. No word touches a shape, also with large system text. The two buttons on the first hackathon open GitHub and the project. | | | |
| 20 | `/skills` | **Skill chips:** Tap **TypeScript**: the chip grows into the list of its projects. Close it: the list returns to the same chip. Double-tap a chip: the list opens and stays open, and no project opens by itself. | | | |
| 21 | `/achievements` | **Ring and calendar:** The ring grows once, part after part. Tap **Easy**, **Medium**, **Hard** and **All**: ring, bars and number move together, and **the bottom bar stays where it is**. Scroll to the calendar: it comes in as one wave. Tap a day: it is marked and its text shows. | | | |
| 22 | `/contact` | **Form:** Tap a field: its label moves up, a ring shows which field is in use, and nothing else moves. Tap **Send Message** with empty fields: the errors fade in, and the form does not move, also with the keyboard open. *Only if you want to send yourself a real message:* the button closes to a circle and becomes the check mark. Then see if the message has arrived. | | | |
| 23 | **More** -> theme and palette | **Theme and palette:** A theme spreads from its button, and its neighbors give way while you press it. A palette blends in, all colors at the same time. | | | |
| 24 | `/about`, at the top | **Messages:** Open the search, type "sound" and tap **Toggle tactile sound effects**. Open the search again and tap it once more within seven seconds: the second message lifts the first one. Do it twice more: no message is there twice, and the sound is off again. | | | |
| 25 | Rows 14 to 17 again, with less motion | **Reduced motion:** iPhone: *Settings -> Accessibility -> Motion -> Reduce Motion*. Android: *Settings -> Accessibility -> Remove animations* (on some phones one level deeper, under color and motion or vision). Everything still works, but only fades or changes at once. Nothing slides, grows or turns. | | | |
| 26 | `/nothing-here`, and offline (row 9) | **Message pages:** Press the large shape: it is a clover for as long as you press. The "404" and the icon do not move. | | | |

---

## Color

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 27 | `/projects`, in light and in dark | **Project colors:** Every card has its own color, and it suits the picture on it. Tap a card: the same color stays all the way to the top of its page. Go to the end of the page: the next project has its own color too. Every text is easy to read, also outdoors. | | | |
| 28 | `/contact` | **Fields:** The boxes have round corners and no line, and you can still see at once where to tap. Tap **Send Message** with empty fields: the wrong ones turn light red and are easy to tell from the others. | | | |
| 29 | `/` (the filters above the projects) | **Chips:** Press and hold a filter: its corners get squarer. Let go: it is selected and round. | | | |

---

## Typeface

How the letters are drawn on an iPhone could not be tried on a Windows computer.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 30 | `/` (fresh private/incognito tab), then `/about` and `/achievements` | **Round headings:** Titles, headings and large numbers have round letter ends, the small text does not. The titles of the pages are clearly bolder than the headings below them. Nothing moves when the letters appear, and no word is cut off at the edge. Turn the phone sideways: the same. | | | |

---

## Color, shapes and photos

On a computer, all five parts passed in Chrome and in the engines of Safari and Firefox, with simulated touch. What a computer cannot show is how they feel in the hand, the phone's own share sheet, and the camera.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 31 | `/projects`, `/about`, `/skills`, `/achievements`, `/contact`, `/resume`, `/nothing-here` | **Colored openings:** Each page opens with a large panel in a color of its own and a huge form that the edge cuts off. No word lies on the form. Tap the form: it turns into another one and back. Change the page: the form of the last page turns into that of the new one. Scroll slowly: the form turns, the icon on it does not. Then turn the phone sideways and load each page again: its title is on the first screen, beside the form. | | | |
| 32 | `/skills` | **Wall of skills:** Every skill has a form of its own, and every name is easy to read. Scroll through quickly: nothing is blank and nothing jumps. Press a skill with a small number: its form changes under your finger. Let go: the list of its projects unfolds out of the form. Close it: it folds up into the same form. Then tap a skill twice, quickly: the list opens, and nothing else happens. Open **Filters**, choose a type: the forms travel, grow in and shrink away. | | | |
| 33 | `/` (selected projects) | **Carousel:** Swipe sideways, first slowly, then hard: one project after the other gets large, and the row always stops with one in front. Swipe up and down across it: the page scrolls, and nothing opens. Tap the narrow picture at the side: it comes to the front. Tap the project in front: its page opens out of it. Go back: it returns to its place, and the same project is in front. | | | |
| 34 | `/projects/repograde`, then `/projects/hindsight` | **Toolbar:** It stands where the bottom bar was, and keeps clear of the home indicator. At the top of the page it is in the middle. Scroll down until the button for the live site (or the code) is gone: a large button grows in beside it. **Share:** the phone's own share sheet opens, and closing it shows no message. **Screenshots:** the picture opens out of its place. The arrows lead to all projects and to the next one, and on the list the bottom bar is back. | | | |
| 35 | Any page: **More** -> the colors -> **Use a photo** | **Colors from a photo:** Take one from the library, then one with the camera. After a moment a card with the photo comes up, and its first color spreads over the page. Tap the other colors, and change the page while the card is open: the card stays, and it covers no button. Close it: the colors stay, also after loading the page again. Do it once in airplane mode: it works the same way. **Default** in the same place brings the site's own colors back. | | | |
| 36 | Rows 31 to 35 again, with less motion (see row 25) | **Reduced motion:** The forms stand still, the carousel is an ordinary row of equal items, the dialog and the card only fade, and a new color changes at once. | | | |

---

## The new Home

On a computer, all of it passed in Chrome and in the engines of Safari and Firefox, with simulated touch.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 37 | `/` (fresh private/incognito tab) | **Poster:** After the loading screen, "Meet." fills the width of the screen. The large form behind it turns slowly and becomes another one every six seconds, without a stutter. Where it lies behind the letters, they have another color. Look at the edge of the form for a while: no letter is doubled or has a gap there. All three buttons are above the bottom bar. Turn the phone sideways and load the page again: the name, the line and the buttons are on the first screen. | | | |
| 38 | `/` | **Touch and pause:** Tap the form, then a few times quickly: it becomes the next one each time. Tap the round button with the two bars: the form stops. Open another page and go back: it is still at rest. Tap the button again: it goes on. Put the browser in the background for a minute and come back: it goes on as before, without a jump. | | | |
| 39 | `/` (the widgets below the poster) | **Widgets:** The clock shows the time in India, and its hands swing there once. Wait for the next minute: they go on. Press CGPA, the mail sign, GitHub and Projects: the form changes under the finger, and the right place opens. LeetCode has a wave instead of a form. Go back each time: the page is where you left it. Every word on the widgets is easy to read, in light and in dark. | | | |
| 40 | Rows 37 to 39 again, with less motion (see row 25) | **Reduced motion:** The form stands still, and there is no button to stop it. Nothing changes under the finger. The clock is right all the same. | | | |

---

## Smoother on phones

Measured on a computer that was slowed down. Only a phone in the hand can tell whether it feels right.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 41 | `/projects`, then every other page | **Scrolling:** Flick down to the end and back up, right after the page came in and again a few seconds later. It keeps up with the finger. Nothing is blank, and nothing jumps. | | | |
| 42 | The bar at the bottom | **Page changes:** Go around all pages, also quickly one after the other, and back to Home a few times. The selection slides without a stop, and the new page follows. | | | |
| 43 | Cards on `/projects`, forms on `/skills` | **Presses:** Start to scroll on a card: it does not react. Press and hold it: it does. A quick tap still shows that it was pressed. The bar answers at once. | | | |
| 44 | More in the bar, a skill on `/skills`, the filters and a quick preview on `/projects` | **Windows open at once:** Tap each one a few times. It opens right after the tap and does not stumble. Close it and scroll at once, up and down: nothing behind it is blank or has moved. | | | |
| 45 | A tablet. Paste the address with `/achievements#achievement-github` into a new tab | **A link straight to a section:** The page ends with the heading "GitHub activity" near the top. Touch the page while it is still on its way: it leaves the way to you. | | | |

---

## Projects in their own color, the year in shapes, and the end of a page

On the live site since 30 December 2026, together with the tiles of row 19. Leave out the heatmap in row 11 and the last sentence of row 18: rows 48 and 47 take their place. On a computer, all of it passed in Chrome with simulated touch, and it was looked at in the engines of Safari and Firefox.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 46 | `/projects` -> a card -> **All projects** | **A project in its own color:** The card grows into a panel in the project's color, with its name as large as the screen allows and the screenshot in front of a large form. That form starts as the one of the page before and becomes the project's own. Everything on the color is easy to read, light and dark. **All projects** brings you back to the card. Try RepoGrade, PlayHub and MeetOS. | | | |
| 47 | The end of a project page | **The next project:** The page ends with the next project, in the color of that one. Tap it: the panel becomes the top of its page, without a flash. Go back: you are at the end of the last page again. Then go through three projects quickly. | | | |
| 48 | `/achievements` (**GitHub**) | **The year in shapes:** The months grow in one after the other, once and without a stutter, and the days follow as one wave. Tap a large dot: a ring marks the day and its text shows. All numbers are easy to read, light and dark, also with the phone held sideways. | | | |
| 49 | `/achievements` (**Certifications**) | **Badges:** Press a badge: it becomes another form. Tap it: it unfolds into the certificate with its topics and documents. Close it: it folds up into the same badge. Open a document from there and come back. | | | |
| 50 | The end of `/`, `/projects`, `/about`, `/skills`, `/achievements` and `/resume` | **The end in color:** The large form turns into its place while you scroll to it, without a stutter. Tap **Say hello**: the panel becomes the one of Contact, and the form the form there. Go back: you are at the end again. The bottom bar covers none of it. | | | |

---

## Google's icons, and the rail

On the branch `m3e-icons-rail`, not on the live site yet.

| # | URL Path | Check & What to Look For | iPhone (Safari) — Pass / Fail | Android (Chrome) — Pass / Fail | Screenshot |
| --- | --- | --- | --- | --- | --- |
| 51 | Every page | **Icons:** They are bold and round, and equally strong everywhere. In the bar, the selected one is filled. None is blurred or cut off. | | | |
| 52 | A tablet, upright and sideways | **The rail:** Upright it has four destinations and **More**, sideways all six. Turn the tablet a few times: the page never stands under the rail. On a large tablet held sideways (from 1320px), tap the menu button: names and page glide, the icons stay. Reload: it is still open. | | | |
