# M3E log

Newest first.

## Clearer words (1 January 2027)

On the branch `m3e-clear`, from `main` (`7c49baf`). Not merged and not deployed.

### 1. What is new

| Part | Before | Now |
| --- | --- | --- |
| The first screen of Home | "Hello, I'm Meet." and "Building thoughtful software…". The resume was an icon | The whole name, "Computer science student looking for a software internship.", and "Resume" as a word. When `availability.open` is false, the old headline returns |
| About | Claims larger than the work: "Distributed APIs" as learnt, "fluid physics interactions", "No synthetic AI fluff" | Plain sentences about what the projects show. Hindsight no longer names SQLite, which its repository does not use |
| Achievements, recent repositories | Forks of other projects (Rocket.Chat, headlessui) at the top, as if Meet had built them | Only Meet's own. Forks no longer count for the languages either |
| Contact | "Your email app opens…" beside Send, which sends directly | "Your message goes out from this page." |
| Titles in the browser | "Resume · Meet Kapadia · Meet Kapadia — Portfolio" | "Resume · Meet Kapadia", and as short on every page |
| Resume, CodeChef | "checked by hand on Nov 11, 2026" | "as of Nov 11, 2026" |

- **What stayed:** the headline "Building thoughtful software…" on the resume, the student pass and the picture for links.

### 2. The desk test

It failed on `main` and had passed on the branch with the same code. A press on the plant scrolls the page smoothly to its part. The test jumped back to the top while that was still going on, so sometimes the desk was out of view when it looked for the camera. It now waits until the page rests at the top. It also looks for a thing just below its name, not across all of the canvas, waits longer for a slow computer, and lets a shift below .0001 pass. Five runs in a row passed.

### 3. Checks

- The first screen at 31 sizes from 320 to 2560px: one line for the name, at most three for the sentence, one row of buttons. On phones of 390px the mail button had dropped to a second row, half behind the bar.
- 255 unit tests (new: forks), lint, types and build pass, and the whole browser suite in parts.

## A desk in 3D on About (1 January 2027)

On the branch `m3e-desk`, from `m3e-contact` (`f3f9129`). Not merged and not deployed.

### 1. What is new

| Part | Before | Now |
| --- | --- | --- |
| The top of About | A flat form with an icon | The same form at first. When the page has come to rest, a desk in 3D grows out of it. It turns with a drag or a button and leans under a mouse |
| Ways into the page | Scrolling | Five things on the desk lead to a part of the page: books to Education, the briefcase to Experience, the screen to How I build, the camera to Campus communities, the plant to What I'm learning |

- **Names:** a mouse or the keyboard shows the name of a thing. On a phone the first tap shows it, and the second one goes there. "How I build" is there from the start, so one sees that there are names.
- **Who keeps the flat form:** computers without a graphics card, weak ones, and visitors who save data.
- **Colors** come from the palette and follow every change. In the light palettes made from one color the panel is dark, so the desk takes their light tones there.
- **The panel is taller on phones and tablets**, because the desk needs more room than the form. That room is there from the start, so nothing jumps.

### 2. What the tests found

- **Chrome says it has a fast graphics card when it draws with the processor.** The page reads the name of the card as well.
- **The mouse met only what stood in the back half of the desk.** The search for the thing began in the middle of the room.
- **A tap near the top of a thing opened it at once,** because its name came up below the finger.
- **The camera is smaller than the tip of a finger.** A tap up to 18px beside a thing counts.
- **The page stood still for 450 ms** on a processor 6 times slower. The desk is built in small pieces now, and the longest pause is about 170 ms.

### 3. Checks

- **New in the browser suite:** the desk at 8 sizes, from four sides each, with mouse, touch, keyboard and reduced motion, and the flat form without a graphics card. New unit tests: every thing is whole and stands on the floor, and every link leads to a part of the page.
- 254 unit tests, lint, types and build pass, the whole browser suite in parts, and the loading screen's own test.
- **Speed:** the first picture of About comes as fast as before (452 ms, before 448, on a processor 4 times slower). The 3D library (about 150 KB) loads after that, and only on About. CLS is 0, and the page still has two stylesheets.
- **Not done:** a real phone.

## Contact is one sentence (1 January 2027)

On the branch `m3e-contact`, from `m3e-fan`. Not merged and not deployed.

### 1. What is new

| Part | Before | Now |
| --- | --- | --- |
| The form | A grey card with four small fields | A sentence in huge letters on the color of the page: "Hi Meet, I'm … Let's talk about … Write back to …". The message has a light card of its own |
| The topics | Five grey circles that take a form when they are picked | Five different forms. The picked one grows, turns into its other form, and fills in the sentence. The page still takes its color |
| Send | A wide button | A large form that turns under the mouse, becomes the loading indicator, and then the confirmation |

- **The subject:** the sentence says "an internship". The message still arrives under the longer subject, "SDE / Internship Opportunity Discussion". One can also write anything else, and a topic never replaces it.
- **What is gone:** the paragraph beside the form. The sentence says the same. Search engines still get it as the description of the page.
- **Every blank is a real field** with a label, its own error and 48px to press.

### 2. What the tests found

- A usual email address did not fit at 320 and 600px. Every blank has a line of its own below 720px now.
- The large form touched the title or the last topic at 390, 844 and 935px. It is smaller there.
- Long words were pressed together: they had the letter spacing of the large ones.

### 3. Checks

- **New in the browser suite:** the sentence at 13 sizes, empty and with short, usual and very long words. The form keeps its height, nothing touches or leaves the panel. New unit tests: the order of the sentence, and the icons of the topics in 18 palettes with every topic.
- 252 unit tests, lint, types and build pass, the whole browser suite in parts, and the loading screen's own test.
- **Two checks of other pages were right only by luck** and are safe now: the tooltip of the wide rail (the page was still scrolling), and the moving tools on Home, which their panel cuts off.
- **Speed:** the first picture of Contact comes as fast as before (436 ms, before 440, on a processor 4 times slower). CLS is 0, and the page still has two stylesheets.
- **Not done:** a real phone, and a real message. The tests answer in place of the mail service.

## Projects like a fan, stories in panels, numbers as forms, "Pick a color" (1 January 2027)

On the branch `m3e-fan`, from `main` (`ec4ddc3`). Not merged and not deployed.

### 1. What is new

| Page | Before | Now |
| --- | --- | --- |
| Home, selected projects | A row of screenshots | One large poster, and the next projects beside it as strips of color with their names. A strip opens into a poster when the row is swiped or the strip is pressed. The next press opens the project |
| Every project page | The problem, the role and the tools as small text and chips | Large panels. The problem fills one in huge letters that get their color while they are read. Status, role, what was hard and what was learned have a tile each. The tools are large colorful words |
| Achievements, coding | A ring, three bars and three pale cards | The total, huge, and a form for each level, as large as what was solved in it. CodeChef and GeeksforGeeks are tiles in strong colors |
| Colors, on every page | A small menu | A window, "Pick a color.": every palette is a form. The one that is picked grows, and its color spreads from it over the whole site. A photo, a color of one's own and light, dark or auto are in the same window |

- **What is gone:** the choice of a level on Achievements, because all numbers are there at once, and the button "Reset", because "Default" is one of the forms.
- **What stayed:** the filter above the projects on Home, and the circle for light and dark.
- **Words:** new ones in the window for the colors, "Built with" for the tools, "Auto" instead of "System", and Hindsight's role begins with a short sentence. No fact has changed.

### 2. What the tests found

- **A color of one's own turned black.** The page follows a moment after the choice, and until then the field was set back.
- **Quick arrow keys were lost** in the window, for the same reason.
- **The message for a photo that cannot be read was behind the window.** It is in the window now.
- **The form for "Hard" was too pale** in some palettes that visitors make (below 3:1).
- **"All projects" stood over the edge** on phones up to 360px wide.
- **On a phone held sideways, a name ran over the picture.** Measured again at 11 low windows.
- **The first picture of Home came 0.09 s later** on a slow phone, because eight huge names were laid out before it. The projects wait for the next frame now, as the widgets do.
- **The row of links on a project page jumped by a few pixels** when the page arrived in two pieces.

### 3. Checks

- 251 unit tests, lint, types and build pass, the whole browser suite in parts, and the loading screen's own test.
- **New in the browser suite:** the window for the colors at 11 sizes with mouse, keys and reduced motion, and the panels of four project pages at 6 widths. New unit tests hold the contrast of all four parts in 18 palettes.
- **Looked at:** 320 to 1920px, light and dark, four palettes, a phone held sideways, and paper.
- **Not done:** a real phone.

### 4. Speed

A processor 4 times slower, no slow network, medians of 7 to 9 runs. "Before" is `main`.

| | Before | Now |
| --- | --- | --- |
| Largest part shown on a phone: Home, a project, Achievements | 336, 344, 268 ms | 264, 344, 276 ms |
| The same on a computer: Home | 424 ms | 316 ms |
| Layout work on a computer: Home, all of it | 276 ms | 506 ms, most of it after the first picture |

CLS is 0, and every page still has two stylesheets. With a real graphics card the row drops as few frames as before (1 to 3%). Drawn without one, it drops more: 43 to 67 of 220 frames at 1366px, before 2 to 5.

## Skills have their own heading in the search (31 December 2026)

On `main`. Skills that the search found were listed under "Pages". They have the heading "Skills" now, and a unit test holds them there. 245 unit tests, lint, types, build and the search's browser check pass.

## Posters, "Where to?", Resume in tiles, How I build (31 December 2026)

On the branch `m3e-posters`, from `main` (`57467d7`). Merged and live since the same day.

### 1. What is new

| Page | Before | Now |
| --- | --- | --- |
| Projects, the eight featured ones | White cards with a picture on top | Posters: the project's own color, its name as large as fits, and its picture in its form. The three without a picture show their icon. A press anywhere opens the project; its color and its picture go to their places on the page |
| Search | A white list in a small window | A window full of color, "Where to?": the six pages as forms, the projects in their colors. While typing, the best match is one large tile |
| Resume, on the screen | Black text on white | Tiles of color with the numbers large, the skills on one dark panel. A project's tile opens its page |
| About, "How I build" | Four short texts in a row | One panel with four round buttons. The one that is picked grows into a form, and its name fills the panel in a color of its own |

- **The Resume on paper is the same as before.** The printed page was compared with the live one, in light and dark, on A4 and Letter: no pixel differs. The PDF and the copied text come from the same content as before.
- **On the screen the Resume leaves out the feature lines of the four projects,** because their tiles open the pages that have them. Screen readers, paper, the PDF and the copied text still have them.
- **The search finds more:** all skills, all projects, and coding numbers. The best match comes first, whatever kind it is. Arrow keys follow the screen, not the order of a list.
- **New words:** the texts of the search window, "Open" on a poster, and four short names for the principles (Real, Local, Expressive, Deep). No other text has changed.

### 2. What the tests found

- **Names too pale in palettes that visitors make.** There the containers are strong colors, so a name in one of them on a main color had 1.9:1. The search window, the skills panel and "How I build" have pairs of their own for those palettes now, and a unit test for each.
- **The best match was not the best.** "react" found Mann Beauty Studio first.
- **A long name broke** ("RepoGrad / e") as soon as the page had a scrollbar.
- **On paper, two letters stood a hair closer** after a number got a large copy for the screen. The sentence on paper is one piece again.
- The page check knows two more things: a tile may cut off its form, but not the words on it (`data-cuts`), and a link that lies over its whole tile is as large as the tile.

### 3. Checks

- **New in the browser suite,** with a mouse, a finger and reduced motion: no word of a poster is broken, covered or cut off at 13 widths, no row has a gap, a poster opens from its corner, the keys and the best match of the search, a project's tile on the Resume, paper without decoration, and "How I build" with mouse, finger and arrow keys, always at the same height.
- 244 unit tests, lint, types and build pass, the whole browser suite in parts, and the loading screen's own test.
- Two checks failed once and then passed twice: the wide rail, and the colors from a photo (it failed while many files were being copied).
- **Looked at:** 320 to 1440px, light and dark, and two palettes made from a color.
- **Not done:** a real phone.

### 4. Speed

A phone with a processor 4 times slower, no slow network, medians of seven. "Before" is `main`.

| | Before | Now |
| --- | --- | --- |
| Largest part shown: Projects, About, Resume, Home | 336, 376, 320, 360 ms | 332, 428, 388, 400 ms |
| Page before compression: Projects, About, Resume | 140, 124, 92 KB | 147, 124, 117 KB |

CLS is 0. Every page still has two stylesheets, and the one of all pages is as large as before.

## The middles of four pages (31 December 2026)

On the branch `m3e-middles`, from `main` (`e02f8fa`). Not merged and not deployed.

### 1. What is new

The pages opened and ended in color, but between that they were lists and grey panels.

| Page | Before | Now |
| --- | --- | --- |
| Home, "Different tools. Same curiosity." | A grey panel with a table of tools | A purple panel. All 36 tools pass by in three rows of large letters, with forms between them. A button stops them |
| Skills, the roadmap | A list along a thin line | Two large tiles for what is practiced and learned now, three small ones for what is only explored. A press anywhere on a tile opens what it covers |
| Projects, "Explorations & Ideas" | Twelve equal rows | Prototypes are tiles of color. Concepts are forms with their name on them; the two that have a page have strong colors and an arrow |
| Contact, the topics | Five chips | Five round buttons. The one that is picked becomes a form, the large form on the page turns into the same one with its icon, and the panel gets other colors |

- **The wave above the roadmap says where the learning is, not how much is done.** It has one piece for each topic, a wave up to the current one and a plain line from there.
- **The rows on Home** hold only tools from `content/skills.ts` that are marked as used, not those that are studied. Screen readers get them as a list by group.
- **On phones** five concepts have a shorter name on their form (`shortName`). Screen readers get the whole one.
- **No text of the site has changed,** apart from the short names, the short topics, "What it covers" and the two names of the button.

### 2. What the tests found

- **A press on a tile was lost, with a mouse only.** Pressed buttons get a filter, and a filter makes the button itself the frame of what it lays over the tile. So the area shrank under the mouse. Both kinds of tiles have no filter now, and the rule is in `M3E_RULES.md`.

### 3. Checks

- **New in the browser suite,** with a mouse, a finger and reduced motion: the rows rest off the screen and stop when asked, a tile opens from its corner and closes again, the preview of a prototype gives the focus back, five topics have five looks, also when they are picked faster than the form can turn.
- **New unit tests:** contrast of all topics and of the moving names in every palette, all tools are there once for screen readers, no outline twice on a page, a form can go on to a third one from any point.
- 236 unit tests, lint, types and build pass, the whole browser suite in parts, and the loading screen's own test.
- **Looked at:** 320 to 1440px, light and dark.
- **Not done:** a real phone.

### 4. Speed

A phone with a processor 4 times slower, no slow network, medians of seven. "Before" is the site from before the texts of six projects changed.

| | Before | Now |
| --- | --- | --- |
| Largest part shown: Home, Skills, Projects, Contact | 372, 300, 312, 284 ms | 376, 352, 340, 252 ms |
| Page before compression, same pages | 114, 149, 128, 75 KB | 139, 166, 144, 90 KB |

CLS is 0. While the tools pass by, the same slow processor shows 60 pictures a second and is busy for 13 to 15% of the time, without a single new layout.
## Google's icons, and a rail on computers (30 December 2026)

On the branch `m3e-icons-rail`, from `main` (`d3c6abe`). Not merged and not deployed.

### 1. What is new

| | Before | Now |
| --- | --- | --- |
| Icons | Thin lines, drawn for another set. A selected one was the same line, filled in | Google's Material Symbols, rounded, weight 600. What is selected, and what stands on a form, has the filled one |
| Navigation from 840px | Names in a row in the header | A rail of 96px at the left edge with all six destinations, an icon over each name |
| The same from 1320px | | A menu button above them opens the rail to 220px, with the names beside the icons |
| Header from 840px | Name, six links, tools | Name at the left; search, palette and theme at the right |

- **The rail stays as it was left**, on every page and on the next visit. It has its width from the first frame.
- **Nothing on the way loses its place.** The page has its new width at once and glides there. Each icon stays exactly where it was, only the names change sides. The line that is being read stays at its height.
- **600 to 839px** has the same rail as before, with four destinations and "More". Phones keep their bar.
- GitHub and LinkedIn are not in Google's set. Their logos are solid now, to match.

### 2. What had to follow

The page is 96px narrower beside the rail, or 220px. So every step that depends on the width comes 96px later: the wall of skills, the carousel, the months, the poster, the ends of the pages. The large titles follow the room they have, not the window. A tooltip in the rail stands beside its button, because below it, it covered "Home".

### 3. Checks

- **New in the browser suite:** the rail, open and closed, at ten sizes and on every page. Icons in place, reading place, next visit without a shift, keyboard, quick presses, tooltip.
- **Once, by script:** every page at about 80 window sizes with the rail closed, and from 1320px with it open too. Nothing overlaps, is cut off or stands under a form. What it found is repaired.
- 231 unit tests, lint, types and build pass, the whole browser suite in parts, and the loading screen's own test.
- **Looked at:** all pages, light and dark; high contrast, print, large text, focus.
- **Not done:** a real tablet or a touch screen on a laptop. Rows 51 and 52 of `DEVICE_TEST_SHEET.md`.

### 4. Speed

This version and `main`, in turn, eleven times each, medians. A processor 4 times slower, no slow network.

| Largest part shown | Before | Now |
| --- | --- | --- |
| Phone: Home, About, Skills | 360, 336, 424 ms | 416, 356, 328 ms |
| Computer: Home, About, Skills | 560, 548, 492 ms | 372, 372, 440 ms |
| Loading screen, pictures dropped on a computer 4 times slower | 12.8% | 13.0% |

CLS is 0. The new icons are about 7.5 KB more to load, and a page is 13 to 33 KB larger in all. Opening the rail keeps such a slow computer busy for 0.12 to 0.24 seconds before it moves.

**The "⌘" in the search button cost more than all the rest.** From 840px that button shows its shortcut now. The site's font has no such sign, so the browser looked for it in every font of the computer: 70 to 150 ms more in the first layout, and the loading screen dropped 15 to 22% of its pictures instead of 11 to 14%. The sign is drawn now, as in the sheets (`<KeyText>`). `main` still has it as text in wide windows. The letters after it stay in the stylesheet: as text they would become part of the button's name.

## A wrong address marks nothing (30 December 2026)

On the branch `m3e-pages`, after it had been merged into `main`. Not in `main` and not deployed.

### 1. What was wrong

To know which entry to mark, the navigation looked at the address. On the 404 page the address says nothing about the page.

- **On the live site too:** a wrong address below About, Achievements or Contact, such as `/about/gone`. The server sent the page with nothing marked, and in the browser "About" was marked. React does not accept such a difference (error #418). It threw the page away and built it a second time.
- **On a server of our own:** it makes the 404 page again once an hour, for the first wrong address that comes, and shows that one for all the others. After `/projects/gone`, "Projects" stayed marked for an hour, whatever the address was. Whether Vercel does the same was not tested. It makes no difference any more.

### 2. What it is now

The navigation and the More sheet ask Next.js which page is shown: `usePagePath()` in `components/shell/use-page-path.ts`, from the official `useSelectedLayoutSegments()`. The 404 page has a name of its own there, on the server and in the browser. Real pages are marked as before, and so are the project pages.

### 3. Checks

- **New unit test:** the header and the bar, as the server writes them, for a wrong address below every page. It failed before. 230 unit tests pass, and so do lint, types and build.
- **New in the browser suite:** six wrong addresses, with nothing marked and no error. It failed before, with #418. The whole suite in four parts passes, and the loading screen's own test too.
- **The hourly renewal,** brought forward on a local server, with `/projects/gone` asked for first: before, "Projects" was marked on every wrong address. Now nothing is.
- **By hand:** 390, 768 and 1440px, mouse, touch and keyboard, quick presses, back and forward, with and without motion.

| Phone with a processor 4 times slower, medians | Before | Now |
| --- | --- | --- |
| First visit to `/about/gone`, busy for | 194 ms | 135 ms |
| First visit to `/about/gone` and `/nothing-here` on slow 4G, largest part | 772 and 736 ms | 752 and 760 ms |
| From Home to Projects, and from Achievements to About, the longest time busy in one go | 78 and 49 ms | 69 and 44 ms |
| A tap on More, and on a link to a section | 128 and 112 ms | 136 and 104 ms |

CLS is 0. Only the first line is a real difference. The others are smaller than those between two runs of the same version.

## Both together: m3e-bolder in m3e-pages (30 December 2026)

The two entries below were made side by side, on the branches `m3e-bolder` and `m3e-pages`. Now `m3e-pages` has both. It is in `main` and on the live site since the same day.

### 1. Where the two met

| | Now |
| --- | --- |
| Certificates | Badges, from `m3e-pages`. Without scripts a badge cannot open, so there they are tiles, from `m3e-bolder`, with every text and link |
| Experience and hackathons | Tiles, from `m3e-bolder`. The old card had no use left and is gone |
| GitHub, and the end of the pages | From `m3e-pages` |
| Forms on Achievements | Each has one outline, in one place. Both parts had brought their own |
| Room kept free for what is further down | Measured again on About and Achievements, 320 to 839px |

Git found nine files with changes in the same places. Three more things only showed in the finished page or in the tests: a label that had moved, a helper that was there twice, and the next one.

### 2. Every page had a stylesheet more

The page ends and the tiles both belong to the stylesheet of all pages. With both in it, it passed about 111,000 characters, and from there on the build cuts it in two. So every page waited for three files instead of two. Neither branch could see that alone. The suite did.

- The menu and the loading indicator have files of their own now and come with their part, as the text field does. Only Projects has the one and only Contact the other. What only Home needs is in Home's file.
- The colors of the tiles are written without repeating what dark mode and palettes made from one color have in common. All 90 pairs are the same as before.
- It has 110,400 characters now, and every page waits for two files again. `M3E_MOTION.md` has the limit, under "One more stylesheet".

### 3. Speed

The version before the merge and this one, in turn, medians. A phone of 390 by 844px with a processor 4 times slower; the mouse wheel at 1440px.

| | Before | Now |
| --- | --- | --- |
| From Home to Achievements, the longest time busy in one go | 172 ms | 176 ms |
| From Home to About | 56 ms | 55 ms |
| From Achievements to About | 58 ms | 49 ms |
| Scrolling About and Achievements by finger, pictures dropped | 0 and 2 | 0 and 0 |
| The same with the wheel | 0 and 0 | 0 and 0 |
| First visit on slow 4G, largest part: Home, three series | 1068 to 1116 ms | 1112 to 1116 ms |
| Projects, Contact, About | 1168, 980, 1028 ms | 1144, 992, 1052 ms |
| Achievements, three series | 1020 to 1060 ms | 1064 to 1072 ms |

CLS is 0 everywhere. The old version, served twice at the same time, differs from itself by 24 ms on Home and 40 ms on Achievements, so the first visit did not get slower by anything that can be measured. The work before the first picture, without a slow network, is the same: 364 ms on Home (before 358 and 374), 285 ms on Achievements (before 273 and 288). What has to arrive for it is 0.6 KB more on Home and 1.3 KB more on Achievements.

### 4. Checks

229 unit tests, lint, types and build. The loading screen's own test. The whole responsive suite in four parts on the last build, all passed, with the accessibility check (axe) on every page. The first run had found two things: the third stylesheet of section 2, and a check that still looked for the links on the old card. It looks at the links of the certificates now.

By hand: About and Achievements whole at 390, 768 and 1440px, light and dark, and in two palettes of a visitor. Certificates with and without scripts. Every control on 19 pages can be pressed, at 390 and 1440px. Home, Projects, a project page, Skills, Contact and Résumé are the same as before the merge, pixel by pixel, in three sizes, light and dark, and so is the open menu. Held sideways, the suite finds what it found before in very low windows (next entry, section 4), and nothing new.

**Seen on the way, not from this merge, and fixed in the entry above:** the 404 page can mark "Projects" in the navigation although the address has nothing to do with it. The server renders that page again once an hour, for the first wrong address that comes, and then shows it for all of them. If that one began with `/projects/`, "Projects" stays marked for an hour. `main` has the same code.

## Projects in their own color, a year in shapes, and a color to end with (30 December 2026)

On the branch `m3e-pages`, from `m3e-preloader` (`3bdde0a`), so the new loading screen is in it too. Not pushed, not merged and not deployed. These are the three ideas from `SEND/ideas-next`. Their rules are in `M3E_RULES.md` and `M3E_MOTION.md`.

### 1. What changed

| | Before | Now |
| --- | --- | --- |
| Top of a project page | Title, a small panel with the screenshot, and the links, on the color of the page. The sentence about it came further down | One panel in the project's own color, as high as the screen. The name is as large as its room, with the sentence and the links below it, and the screenshot stands in front of a large form |
| End of a project page | Two links to its neighbors | The next project in the color of that one. It grows into the top of its page, and "back" brings it back. The one before stays a link below it |
| GitHub, on Achievements | Numbers, bars and a calendar that had to be scrolled sideways | One dark panel. Every month is a form and every day a dot, both larger for more. All of it fits |
| Certificates | Four cards with everything on them, 2300px on a phone | Four badges with their year, 670px. Pressed, a badge unfolds into its topics, documents and links |
| End of Home, Projects, About, Skills, Achievements and Résumé | A gray footer. Home had a section above it | The two colors that the page begins with, and one large form to press. It becomes the top of Contact |

**Decided on the way,** and easy to change:

- "Say hello" leads to Contact. On Home it opened a mail program before. The address is still on Contact, in the footer of the project pages and behind "Copy email" at the end of every page.
- The sentence about internships stands at the end of Home only, as before.
- Project pages end with the next project. Contact is where the end leads to. Both, and the 404 page, keep the quiet footer.
- Without scripts a badge cannot open, so there every certificate is a card with all of its details, as before.

### 2. Results

A phone of 390 by 844px with a processor 4 times slower. The version before and this one ran in turn, 7 to 11 runs each, medians. Runs that Windows had slowed down are left out.

| The longest time the page is busy in one go | Before | Now |
| --- | --- | --- |
| A card opens its project | 165 ms | 94 ms |
| A project opens the next one | 113 ms | 87 ms |
| Back from a project to the list | 167 ms | 88 ms |
| From Home to Projects or Achievements | 164 ms | 144 ms |
| The end of a page opens Contact | did not exist | 88 ms |

- **Page changes** lose one picture while they move, as before.
- **Scrolling:** nine whole pages by finger, and four on a computer with the mouse wheel. None of them drops more pictures than before: 0 or 1 of 80 to 365.
- **Taps** answer as before. New: a badge takes 120 ms, a day 72 ms.
- **First visit** on a slow 4G connection: the largest part is there after 976 to 1224 ms. Before it was 968 to 1216 ms, so the difference is noise. CLS is 0.

**What was slow before this change, too.** While a new page came in, two parts of the site set a state to the value it already had. React then did everything else of the page in the same go. Both set it only when it changes now. That is most of the gain in the table.

**Tried and left out,** because it gained nothing: reading all timings ahead, drawing the months ahead, and fewer sizes for their numbers.

### 3. Checks

227 unit tests, 17 of them new, lint, types and build. The loading screen's own test. The whole responsive suite in four parts on the last build, all passed: every page in 13 widths, light and dark, in five palettes, and 26 groups. Four groups are new: the year, the certificates, the ends of the pages, and the names of all projects in 18 windows, with the stand-in font too.

The accessibility check (axe) finds nothing: on whole pages in the suite, and on every new part while it is on the screen, at 390 and 1440px, light and dark. What it cannot judge, words on a form, has contrast tests of its own in every palette.

By hand: 390, 768 and 1440px with mouse, touch and keyboard, less motion, quick presses, back and forward. Light, dark and two palettes of a visitor, held sideways, forced colors, on paper, without scripts, and with a typeface that comes late. Every control on 19 pages can be pressed, at 390 and 1440px. The engines of Safari and Firefox at 390 and 1440px. Firefox leaves the moving parts out of a screenshot, so its page changes were looked at in a video.

**Found by the checks and fixed:**

- The box of a very large letter is higher than the letter. It lay over "All projects" on a computer and took its presses. The link is above it now.
- In a window that is low and narrow, such as one of two apps on a phone, the picture of a project covered its buttons. There they stand below each other now.
- Without scripts the certificates had lost their details.

The suite learned two things: a label that only screen readers get is not cut off, and neither is a form that its panel cuts on purpose.

### 4. Open

- Measured in Chrome with a slowed processor, not on a phone. Rows 46 to 50 in `DEVICE_TEST_SHEET.md` are for that.
- The extra sideways mode of the suite (`--landscape`) finds the title of Home, Achievements, Contact and Résumé only partly on the first screen in windows of 320 to 430px that are 180 to 240px high. The version before has the same, so it was left.

## Bolder About and Achievements (30 December 2026)

On the branch `m3e-bolder`, from `m3e-preloader` (`3bdde0a`). Not pushed, not merged and not deployed.

### 1. What changed

| | Before | Now |
| --- | --- | --- |
| Education | Beige cards, the CGPA as a line of numbers | The degree in the main color with the CGPA on a form, the two schools with their scores as large numbers |
| Experience and milestones | A timeline with small marks and grey labels | Four large tiles of color, each with a form of Material's library in its corner. The timeline is gone |
| How I build | Cards | Four forms with an icon, on the page itself. The daily environment in large type |
| Campus | Cards with small shapes | Three tiles with a form each |
| Patterns, DSA topics | A list and labels | Four tiles, and the topics in large type |
| Experience, hackathons on Achievements | Beige cards | One wide tile and two large ones. The links are buttons in the color of the form |

Every text is the one that was there, and so are the addresses of the sections. "Current" stands beside the date now. Certificates and GitHub activity are as before, because other work on them is under way.

The colors are official roles. Which ones go together, the sizes and the motion are our choice. Dark mode and palettes made from one color have pairs of their own.

### 2. What the checks found

- In a teal palette the form was too close to its tile (below 3:1). The color of the page passed the test and looked like a bite taken out of the corner. Light palettes use `inverse-primary` now, dark ones the highest surface.
- "Programming", "International" and "Photography" broke in the middle at some widths. No word breaks and none touches a form at 320 to 1920px; that is part of the suite now.
- On paper, the round corners cut off the first letters.
- The tile styles were a third style sheet for the page to wait for. They are in the main one now.
- The overflow check knows that a tile cuts off its own form. What stands on the form still has to be inside.

### 3. Results

Medians of 3 runs on the slowed phone and 6 on the computer, both versions in turn. In Chrome without a graphics card.

| | About before | About now | Achievements before | Achievements now |
| --- | --- | --- | --- | --- |
| Largest element, phone, processor 4 times slower | 540 ms | 564 ms | 296 ms | 336 ms |
| Largest element, computer | 136 ms | 160 ms | 152 ms | 140 ms |
| Frames dropped while scrolling, phone | 3.0 % | 0.7 % | 5.2 % | 6.7 % |
| Frames dropped while scrolling, computer | 0 % | 0 % | 0 % | 0 % |
| CLS | 0 | 0 | 0 | 0 |

The differences are smaller than those between two runs of the same version. Some runs stalled, in both versions: other programs were busy. In a freshly started browser, eight times each, both dropped at most 1 %.

### 4. Checks

212 unit tests, two of them new (the color pairs in all palettes, one outline for each form), lint, types and build. The loader's own test passes. The responsive suite in 11 parts, three at a time, on the final build: nine passed. The carousel missed one of three quick presses once, and passed three times out of three when repeated. The new tile check scrolled before the page's script had started; it waits for that now and passed nine times out of nine. Print, forced colors and a phone held sideways were looked at in Chrome.

Not checked: real phones. Row 19 of `DEVICE_TEST_SHEET.md` is new.

## The loading screen becomes the poster (30 December 2026)

On the branch `m3e-preloader`, from `m3e-pages` (`93dc4d5`). Not pushed, not merged and not deployed.

### 1. What changed

| | Before | Now |
| --- | --- | --- |
| Background | The page's color | The poster's color, over the whole window |
| Number | 44 to 68px, below the form | As large as the window allows, in the poster's typeface. The digits change their color where the form lies behind them, like the name on the poster |
| Form | A rounded square that turned | Grows with the number and becomes a circle, a clover, a sun and the cookie the poster starts with |
| Progress | A thin bar | The number and the size of the form. Screen readers still get a progress bar |
| End | Faded out in 140 ms | The panel shrinks to the poster and the form goes to its place, 520 ms |
| Longest time | 1.5 s | 1.85 s |
| When all is there at once | The number jumped to 100 and waited | It takes at least 850 ms from 1 to 100 |
| Skip button | Leaned toward the mouse, text included | An ordinary button of the kit |

The real loading tasks, "once per visit", Escape and the button work as before. With less motion the form stands still, the number counts, and the screen fades. It also fades when the poster is not on the screen: after a reload further down, or with a link to a section.

### 2. Results

Steps without a new picture, medians of 6 runs each, both versions in turn. In Chrome without a graphics card, so a real computer has it easier.

| | Before | Now |
| --- | --- | --- |
| Phone, processor 4 times slower | 11.8 % | 9.9 % |
| Computer, processor 4 times slower | 9.7 % | 11.3 % |
| Computer | 1.1 % | 3.6 % |

On the fast computer that is two or three pictures, all of them in the landing. While it counts, none is missing. A later round of 9 runs, while other programs were busy, gave 4.4 % before and 4.5 % now. Our limits are 10 % and, on the slowed processor, 35 %. CLS is 0 on five sizes. The largest element is still the name on the poster, and the first picture comes as early as before.

**What made it smooth.** The first version dropped 8.4 % on the computer and 23 % of its landing.

- The panel does not change its outline. It has the size of the poster from the start of the landing, is shown larger, and shrinks. Nothing is drawn again.
- The form turns on a layer of its own, and what is in it turns back. When the script turned it instead, phones dropped 43 %, because the browser is busy with the page at that time.
- The form comes to rest while the number goes from 66 to 100. Turning, moving and growing at once was too much.

### 3. Checks

210 unit tests, four of them new, lint, types, build. The loading screen's own test passes; new in it: panel and form have to be sent to exactly where the poster is. The responsive suite in 11 parts, three at a time: ten passed. The one with 200 % zoom found that the empty places beside a single digit reached out of the window. They take up no room now, and that check, the intro on four sizes in every width of the Default palette and the loader's test passed again on the last build. Looked at in the engines of Chrome, Firefox and Safari, at 390 to 1440px, sideways, light and dark, in two palettes of a visitor, with less motion and with forced colors.

### 4. Open

- Measured in Chrome, not on a phone or in Safari. Row 1 in `DEVICE_TEST_SHEET.md` is for that.

## Faster taps, and links straight to a section (30 December 2026)

On the branch `m3e-fluid`. Not pushed, not merged and not deployed. Nothing looks different. The rules are in `M3E_MOTION.md` under "What costs frames".

### 1. What changed

| Where | Cause | Now |
| --- | --- | --- |
| Every dialog on phones and tablets | The browser works out the styles of the whole page when a dialog opens. Only parts more than half a screen away were left out, and no tiles on Skills | Everything that is not on the screen is left out until the dialog closes, the tiles too. It is decided at the press, before the dialog is in the document |
| Opening More | Its 113 elements were made at the tap, and the bar measured its indicator just before the sheet opened, so the browser laid out the page twice | React makes the sheet ahead when it has nothing else to do. The sheet opens first, then the indicator measures |
| Opening a skill | All of about 50 tiles were drawn again | Only the tile that was pressed |
| A tap on a section, such as on Achievements | An inherited value changed for the whole page: 510 elements | Not needed once everything is laid out, so it stays off then |
| A link from another site straight to a section, on tablets | The typeface arrived while the page was on its way, and the sections above became shorter. It ended up to 200px too far | For one second the page follows the section, until the visitor touches anything. A reload is left alone |

### 2. Results

A phone of 390 by 844px at three times the pixels. The version before and this one ran in turn, a new visit for every tap. From the moment the finger lifts to the next picture, medians. Google calls up to 200 ms good.

| Tap | Processor 4 times slower, before | Now | 6 times slower, before | Now |
| --- | --- | --- | --- | --- |
| More, on Home | 264 ms | 184 ms | 352 ms | 272 ms |
| More, on About | 184 ms | 136 ms | 312 ms | 248 ms |
| A skill | 184 ms | 184 ms | 352 ms | 300 ms |
| A section on Achievements | 136 ms | 96 ms | 264 ms | 164 ms |
| The filters on Projects | 112 ms | 88 ms | 176 ms | 164 ms |
| The filters on Skills | not measured | not measured | 220 ms | 176 ms |
| Quick preview of a project | 144 ms | 128 ms | 252 ms | 248 ms |
| Easy, Medium, Hard | 128 ms | 128 ms | 184 ms | 196 ms |

3 runs each at 4 times, 8 at 6 times. Two runs of the same version differ by up to 40 ms, so the last two rows are unchanged. At 4 times, which is what Google's own test uses, every tap is below 200 ms. At 6 times More, a skill and the quick preview are not. What is left there is mostly what stands on the screen, and leaving that out would show.

**Links straight to a section,** with a typeface that arrives 80 to 600 ms late: at 390, 600, 768 and 1440px all end at the section. Before, they ended 81px too far at 600px and 198px too far at 768px.

**Tried and left out.** Laying out the texts of a dialog once beforehand: no gain that can be told from the noise. Rewriting expensive CSS rules: matching all rules takes 5 of 91 ms, so there is nothing to win.

**Checks.** 206 unit tests, lint, types, build, the loading screen's own test, and the whole responsive suite in four parts. It has two new checks: direct links while the typeface is late, and the tiles on Skills that rest behind a dialog. Both fail on the version before. No layout shift in 88 page changes and in 48 windows with jumps. Scrolling Skills, Achievements and Projects drops as few frames as before. 390, 768 and 1440px with mouse, touch, keyboard, reduced motion, quick presses, back and forward: all work. The five longest pages are pixel for pixel the same at the three widths, apart from the times they show: the clock on Home and the last update on Achievements. No error in the browser on 120 visits.

### 3. Open

- Measured in Chrome on a processor that was slowed down, not on a phone. Rows 44 and 45 in `DEVICE_TEST_SHEET.md` are for that.
- When the typeface comes too late for a visit, the page keeps its stand-in fonts, and Home is 27px longer on a phone. The version before does the same.

## Smoother on phones, page by page (29 December 2026)

On the branch `m3e-fluid`, from `main` (`740935a`). Not pushed, not merged and not deployed. Nothing looks different; the colors, the content, the layout and the loading screen were not touched. The rules are in `M3E_MOTION.md` under "What costs frames".

The numbers below are higher than in the older entries because the test is harder: a processor 6 times slower instead of 4, and each page from top to bottom and part of the way back. Compare them only with each other.

### 1. What was slow, and what changed

| Where | Cause | Now |
| --- | --- | --- |
| Every page change | The whole new page was laid out before it could move in, while the screen stood still | Only its first screen is laid out then. The rest follows when the page is at rest, one part at a time |
| The selection in the bar and in the row of sections | A script worked out its outline for every frame, just when the page is busiest | Its frames are worked out once and the browser plays them alone, even while the page is busy |
| Scrolling Home, Projects, Achievements and the project pages | Each part was laid out the moment it came in | It is laid out before anybody gets there, but never while a finger is on the screen or the page scrolls |
| Scrolling, everywhere | The card under the finger showed a press, and took it back once the finger moved on | A press shows after 80 ms. Android waits 100 for the same reason. A quick tap shows it when the finger lifts, and the bars still answer at once |
| Opening More, the search and the shortcuts | The typeface has no ⌘ and ↵, and the phone looked for them in all of its other typefaces: 170 ms | Both are drawn |
| Every dialog | The browser works out the styles of the whole page again when one opens | What is far from the screen rests until it closes |
| Page change on phones | The navigation of the header was measured although a phone does not show it | Only the one that can be seen is |
| The clock on Home | Three formatters for the time in India took 120 ms | India has no summer time, so the fixed offset is enough |
| "Crafting interfaces" on Home | It loaded a motion library for an effect that only a mouse can see | Plain CSS |

### 2. Tried and taken back

| What | Why |
| --- | --- |
| Letting the browser skip a part again after it was laid out | After a jump the part was empty for one frame. In 36 of 48 windows that counted as a layout shift, up to 0.99. The version before had it too, in 8 of 48. Now none does |
| Keeping everything laid out behind a dialog, too | Opening a dialog dropped more frames than before |
| Skipping project cards on tablets | Two cards share their rows there. The page got 541px shorter and the cards lay over each other |
| Laying out the tiles on Skills while they scroll in | 28 frames dropped instead of 4 |

### 3. Found on the way

- **A layout shift after every page change** (0.27 to 0.92). It came from this work and never left the branch. Chrome books one when a part loses its paint containment, although nothing moves. The suite found it. The containment stays now, and the suite checks page changes and jumps on phones.
- **After a touch, Chrome reported no idle time for more than six seconds.** The rest of the page was not laid out that long. The wait has a limit now.

### 4. Results

A phone of 390 by 844px at three times the pixels, on a processor slowed down 6 times. The version before and this one ran in turn. Medians.

**Scrolling a whole page with a thumb,** 3 runs each:

| Page | Frames dropped before | Now | Longest task before | Now |
| --- | --- | --- | --- | --- |
| Home | 12 of 384 | 1 of 316 | 64 ms | 62 ms |
| Projects | 37 of 357 | 0 of 131 | 91 ms | 18 ms |
| Skills | 5 of 206 | 0 of 169 | 41 ms | 19 ms |
| Achievements | 22 of 435 | 6 of 362 | 90 ms | 35 ms |
| A project | 6 of 250 | 0 of 239 | 40 ms | 40 ms |
| Contact | 4 of 76 | 0 of 46 | 38 ms | 18 ms |
| About, Resume | 1 of 333, 0 of 84 | 0 of 314, 0 of 80 | 31 ms | 19 ms, 14 ms |

**Page changes,** 3 runs each, with 150 ms delay and 9 Mbps:

| From, to | New page there before | Now | Frames lost while it moves, before | Now | Longest standstill before | Now |
| --- | --- | --- | --- | --- | --- | --- |
| Skills, Home | 1.46 s | 1.14 s | 16 of 54 | 1 of 39 | 283 ms | 33 ms |
| Projects, Home | 1.24 s | 0.98 s | 13 of 52 | 0 of 39 | 233 ms | 17 ms |
| Home, Projects | 1.14 s | 1.05 s | 6 of 44 | 1 of 41 | 117 ms | 33 ms |
| Skills, About | 1.05 s | 0.81 s | 2 of 39 | 1 of 39 | 49 ms | 33 ms |
| Projects, About | 0.92 s | 0.76 s | 2 of 40 | 1 of 39 | 50 ms | 33 ms |
| Home, Skills | 1.41 s | 1.21 s | 2 of 40 | 2 of 41 | 50 ms | 50 ms |
| Home, Contact | 0.96 s | 1.00 s | 2 of 41 | 2 of 40 | 50 ms | 50 ms |
| Projects, a project | 0.77 s | 0.79 s | 3 of 39 | 3 of 38 | 67 ms | 67 ms |

**Taps.** 6 runs each, before the two fixes in section 3. Opening More: 344 ms instead of 468, 17 frames dropped instead of 23. The search drops 16 instead of 25, a letter in the search of Projects 7 instead of 13. Everything else is as before, within what two runs of the same version differ. Swiping the carousel: 5 of 100 instead of 6 of 86. The calendar and the row of sections drop none.

**Opening a page,** processor 4 times slower, 3 loads each: LCP on Home 716 ms, before 740. Projects 660, before 660. Skills 724, before 748. The longest task is the same within the noise.

**Layout shifts.** None in 88 page changes at four sizes, half of them with a finger that scrolls at once. None in 48 windows with jumps up and down the page.

**Checks.** 206 unit tests, lint, types, build. The responsive suite in four parts at once: all pass. One group failed on a line of the new test that waited on large screens too. It was corrected and passed on its own. Three older lines of the suite wait a little longer now, because a press shows after 80 ms. The loading screen passes its own test. No error in the browser on 40 visits.

**Mouse, touch, keyboard, reduced motion, rapid input, back and forward** at 390, 768 and 1440px: all work, and going back returns to the same place. Every page has the same height as before and looks the same, apart from less than one pixel where a part now starts on a whole pixel.

### 5. Open

- All of this is measured in Chrome with a processor that was slowed down, not on a phone. Rows 41 to 43 in `DEVICE_TEST_SHEET.md` are for that.
- Changing between light and dark still drops 22 to 24 frames while the color spreads, as before. The whole page changes its color there.
- Older: opened cold on a tablet, a link straight to a section lands about 200px too far. Fixed on 30 December, see above.

## Home as a poster, with widgets (26 December 2026)

On the branch `m3e-home`, from `m3e-bold` (`0fce3b8`). Not pushed, not merged and not deployed. The rows for a real phone are 37 to 40 in `DEVICE_TEST_SHEET.md`. `M3E_RULES.md` and `M3E_MOTION.md` say for each part what is official and what is our choice.

### 1. What is new

| | What a visitor sees |
| --- | --- |
| **Poster** | "Meet." is as wide as the screen. A large form lies over it, turns slowly and becomes another one every six seconds. The letters change their color exactly where the form is. It leans toward the mouse, a press makes it change at once, and a button stops it. The headline and the three buttons are on the first screen, down to phones of 320 by 568px |
| **Widgets** | Instead of four gray boxes: a clock that runs, the CGPA, "Open to internships", LeetCode, GitHub and the projects. Each one has a color of its own and a form, LeetCode a wave. Each but the clock opens the place where there is more. The forms change under the mouse, with the keyboard and under a finger |

- **What moved:** the introduction, the tags, the links to GitHub and LinkedIn, the 3D pass and the banner "Currently building" stand below the poster now. The résumé and Contact are two square buttons beside "Explore My Work".
- **New on Home:** the contributions on GitHub, the same number as on Achievements. How many of the LeetCode problems are easy, medium and hard is a wave now.
- **What Home does not show any more, but still tells a screen reader:** how many of the projects are live or have their code online, the college beside the CGPA, and the UTC offset beside the time. The buttons for the résumé and Contact show a sign instead of words, with the name in a tooltip.
- **Not touched:** the loading screen, all palettes, the header, the carousel and everything below it.

### 2. Tried and taken back

| What | Why | Instead |
| --- | --- | --- |
| Laying the widgets out together with the first picture | On a slow phone the first layout took 166 ms instead of 98, and the name appeared 0.15 s later. Nobody sees the widgets in the first picture | They wait for the next frame (`next-frame`), with their exact height, so nothing moves. The first layout is 96 ms now. Computers got the same later, see below |
| All styles of Home in the file of all pages | It got so large that the build cut it in two, so every page waited for one more file | Home has a file of its own. The other pages load 3 KB less than before |
| Working out the four forms of the poster a second after the page | It was meant to save the one frame that the first turning widget costs, and hardly did. On a slow phone it is up to 60 ms of work while the page still loads | They are worked out with the first change. That misses no frame, because the form turns on by itself meanwhile |

### 3. Found and fixed

| Where | Problem | Now |
| --- | --- | --- |
| Home on a computer. New in this branch | The row with the three buttons was as wide as the panel and lay invisibly over the form. A press beside the buttons did nothing | The row ends with its last button. The new browser check found it, and it presses there every time now |
| Home in nearly square windows, such as half of a Full HD screen, and in low ones between 600 and 839px. New in this branch | The buttons ended just below the first screen | There the words stand beside the form, as in wide windows. The suite now asks for the buttons on the first screen, not only for the title, and that found it |
| Loading screen on a computer. New in this branch | On a slow processor its first picture came three frames later, because the page below it had more to lay out. Its test still passed. Only 20 runs of each version in turn showed the difference: 20.2 % of the steps without a new picture, 17.3 before | The widgets wait for the next frame here too: 15.6 %, 18.4 before in the same runs. The loading screen itself was not touched |
| Contact, the toolbar of a project, Résumé, Projects and the footer. Older, `m3e-bold` has it too | On a slow connection a page comes in pieces. When the rest came, something jumped: the form on Contact by 620px (CLS 0.08), the toolbar by up to 166px (0.02), an address on Résumé into the next line (0.02), the others by a few pixels. One of the 87 page loads for the fonts showed it | These parts wait until they are complete. Nine pages were cut in two at up to 100 places each, at 390, 768 and 1440px: nothing jumps in 2,250 page loads. What still moves, such as a name on a form of Skills when just this form is cut in two, scores 0.00003 or less. The suite cuts every page at 12 places now. Home had no such jump |
| Paper | The new Home was cut off at the right, and showed the signs for pause and mail | It prints the words and numbers only |
| Windows under 320px | The last of the three buttons was cut off | They go on in a second row |
| Wider lines and letters, as some visitors set them | Numbers and the name slid down | They stay in their place. The name is cut off at the right then, but it also stands in the header |
| Tooltip on every page. Older | Beside the edge of the screen it was squeezed, and broke into two lines | It keeps its width and moves aside |
| Firefox | An outline from an SVG is stretched over what reaches out of its element. The form was too large there | `overflow: clip`, now a rule in `M3E_RULES.md` |

### 4. Results

**Checks.** 204 unit tests, lint, types, build. The responsive suite in 25 parts, three at a time: all pass. New in it are the poster, the widgets, the clock, windows that are nearly square, low or zoomed, and pages that arrive in two pieces. The WCAG 2.2 A and AA rules on Home while it is in use, in 15 palettes, light and dark, at 390 and 1440px: 60 runs, no finding. A new unit test checks the contrast of every pair of colors on the poster and the widgets in all palettes.

**Mouse, touch, keyboard, reduced motion, rapid input, back and forward** on Home: all work. 14 quick presses on the form, 9 on the pause button and 30 quick moves over the widgets leave everything as it should be.

**Other engines.** The poster in six window sizes and the widgets look the same in the engines of Safari and Firefox, except for the weight of the letters, which Safari's engine for Windows does not draw.

**Fonts.** 87 page loads with the fonts on time, 1.2 s late and missing: nothing moves. Chrome on Linux can draw letters as wide as whole pixels. Worked out for 261 window sizes, the headline then still has 1 % to spare in its lines.

**Loading** on a phone with a processor that is really 4 times slower and 1.6 Mbps. CLS is 0 everywhere.

| Median | LCP before | LCP now | Longest task before | Now | Blocked before | Now |
| --- | --- | --- | --- | --- | --- | --- |
| Home, 19 loads each | 1.16 s | 1.16 s | 221 ms | 228 ms | 338 ms | 282 ms |
| Projects, 5 | 1.15 s | 1.10 s | 207 ms | 218 ms | 259 ms | 239 ms |
| About, 4 or 5 | 1.13 s | 1.17 s | 219 ms | 223 ms | 331 ms | 206 ms |
| Skills, 4 | 1.28 s | 1.22 s | 219 ms | 229 ms | 359 ms | 381 ms |

Home sends 35 KB less, because most of it needs no script any more.

**Lighthouse.** Accessibility 100 and CLS 0 on Home, Projects and Achievements. Home over HTTP/2, which the live site uses, 5 runs each: score 96 as before, LCP 1.10 s, before 1.13. Over HTTP/1.1 its estimate is 1.06 s instead of 0.91, as on the other pages: Home has two stylesheets now, like them, and there the second one costs a connection of its own. Its Speed Index is higher, 3.99 s instead of 1.66. It compares every moment with the last picture. That is full of color now and keeps moving, and the loading screen before it is not.

**Frames,** counted as in the motion section below. Share of steps without a new picture on the slowed processor:

| What happens | Before | Now |
| --- | --- | --- |
| Scrolling Home with the wheel | 0.0 % | 0.0 % |
| Swiping Home, 8 rounds | 1.0 | 0.5 |
| Page change with a mouse | 12.2 | 11.9 |
| Page change with a finger | 37.2 | 27.6 |
| Pressing the large form, mouse and finger | 2.6, 2.4 | 0.0, 0.0 |
| The mouse on the large form | 0.0 | 0.0 |
| The form turns, nobody does anything, 1440 and 390px | – | 0.0, 0.1 |
| The mouse over all widgets | – | 0.8 |
| Loading screen on a computer, 20 runs each | 18.4 | 15.6 |

- **The widgets under the mouse** miss one frame, once: when the first form turns, its outlines are worked out.
- **The page is longer:** 4,449px instead of 3,766 at 1440px, and 5,126 instead of 4,808 at 390px. The poster takes the whole first screen, and what stood beside the form before stands below it now.

### 5. Open

- Rows 37 to 40 on a real phone.

## Big shapes and color (25 December 2026)

On the branch `m3e-bold`, from `m3e-type` (`b4cd866`). Not merged and not deployed. The rows for a real phone are 31 to 36 in `DEVICE_TEST_SHEET.md`. `M3E_RULES.md` and `M3E_MOTION.md` say for each part what is official and what is our choice.

### 1. What is new

| | What a visitor sees | Commit |
| --- | --- | --- |
| **Colored openings** | Every page except Home and the single projects opens with a large panel in a pair of colors of its own. The edge cuts off a huge form, up to 535px wide and 280px on a phone. Under the mouse or after a tap it turns into another form, and on the next page into the form of that page. The 404 and the offline page have one too | `523ac3d` |
| **Wall of skills** | Each of the 49 skills is a form, and all 35 of Material's library are there. 27 skills unfold into the list of their projects and fold up again | `151f617` |
| **Carousel on Home** | One selected project is large, and the next ones wait beside it. They grow into their next size while the row moves | `199bd12` |
| **Toolbar on project pages, on phones** | Back to all projects, screenshots, share and the next project near the thumb, and one large button for the live site or the code. It takes the place of the navigation bar, because Material never shows both | `7fb04ef` |
| **Colors from a photo** | "Use a photo" in the color picker. Up to four of its colors can be tried on the whole site. The photo is read on the device, never sent and never stored | `ef1d41f` |

- **Home is shorter:** 5,501px instead of 9,363 at 390px, and 4,775 instead of 6,536 at 1440px.
- **What Home does not show any more:** the technologies, the status, the buttons for the live site and the code, and the label "Lead project". On phones and in low windows also not the description. Except for the label, all of it is still on Projects and on the page of the project.

### 2. Tried and taken back

| What | Why | Instead |
| --- | --- | --- |
| Folding the toolbar while the page scrolls, as Material suggests | 0.5 to 1.1 % of the steps without a new picture, 0.0 without it | It stays, which Material allows |
| Sizes from size containers (`cqi`) | Chrome laid out the page before its fonts were there and then once more. Pages appeared 0.1 to 0.3 s later | `--page-width` |
| Finding the colors of a photo on the page itself | The page stood still for 0.6 s on a slow phone | A worker. The longest task is 78 ms |
| Working out the large form when the mouse gets there | 0.7 % of the steps without a new picture | It is ready one second after the page, now 0.0 |
| Sending the 35 forms only to pages that show them | Next.js sends the parts of the 404 page with every page, so they came back, on some pages twice | 4 KB (zipped) on every page |

### 3. Found and fixed

| Where | Problem | Now |
| --- | --- | --- |
| Skills, project preview and filters in Safari. Older than this branch | After a tap, Safari says that a mouse made the click, and it counts every tap as the first. A quick double tap on a skill opened the project that lay under the finger: 3 of 3 times in Safari's engine, also in the version before | 0 of 3. The checks in Chrome use taps like those in Safari (`1b5dc09`) |
| The same on a slow device, also with a mouse. Older | The second click was judged by when its turn came | By when it happened (`6c12621`) |
| Header. Older | Fonts that came late made the name 4px wider and pushed the navigation along | It has the width of its own font from the start (`6c12621`) |
| Header. Older | With such fonts the words of the navigation got wider or narrower too. Parts of it stepped up to 2px aside as the next page opened, on Linux 4px: there Chrome draws letters in whole pixels on a screen of normal density. Too little to be counted here, but GitHub's checks run on Linux and failed. Worked out with whole letters, the score is GitHub's to the last digit | Each word keeps the room it had. Nothing in the header moves, not even with letters 4 % wider or narrower. The suite compares the places themselves, so it finds this on every computer. A first attempt had only told the test browser to draw exact letters (`79b7eb3`). That hid it, and is taken back |
| 404 page on a phone held sideways. Older | Its title was below the first screen | On the first screen, beside the form. All pages are checked in low windows (`6c12621`) |
| Every page. Older | The scripts in the head were sent twice | 7 KB less, zipped (`440a1e1`) |
| Light and dark, and every press. Older | A change of theme worked out every element twice, and two rules looked through the whole page at each press | See "Frames" (`ef1d41f`) |
| Every page. New in this branch | One helper in the wrong file had split the styles. Every page waited for one more stylesheet, and Home for two | Home has one again, every other page two. The browser checks count them (`440a1e1`) |
| Contact on a computer, in dark. New in this branch | The form reaches down to the e-mail address, cut off by the edge of its panel. The accessibility rules do not see the cut and took the form for the ground of the address. It was always easy to read | The address lies above the panel. The suite tries the rules on every page at 1440px too, not only at 390 |
| Home. New in this branch | The button below the carousel said "All 16 projects", counting only the public ones, but its page lists 21 | "All projects", as before |

### 4. Results

**Checks.** 200 unit tests, lint, types, build. The responsive suite in 23 parts, three at a time: all pass. The WCAG 2.2 A and AA rules on 13 pages, light and dark, 390 and 1440px, and on the new parts while they are in use: no finding. The contrast of 6,229 words and icons on the new parts in all 9 palettes, light and dark: nothing too weak, except a button that is off, for which there is no limit.

**Other engines.** All five parts work in the engines of Safari and Firefox: 18 checks in each, and ten ways from page to page in Safari's. The picture is the same as in Chrome, except for the weight of the letters, which Safari's engine for Windows does not draw.

**Fonts.** 87 page loads at 390, 768 and 1440px, with the fonts on time, 1.2 s late and missing, and on Home also with the loader: nothing moved. That is in Chrome. First visits over a line of 1.6 Mbps, four pages each: in the engines of Safari and Firefox too, the fonts are there before the first picture. In Firefox's the words take their final width within 0.1 s of it.

**Loading** on a phone with a processor that is really 4 times slower and 1.6 Mbps, 7 or 8 loads each. CLS is 0 everywhere.

| Median | LCP before | LCP now | Longest task before | Now |
| --- | --- | --- | --- | --- |
| Home | 1.39 s | 1.13 s | 265 ms | 215 ms |
| Projects | 1.13 s | 1.14 s | 204 ms | 204 ms |
| RepoGrade | 1.13 s | 1.10 s | 207 ms | 204 ms |
| About | 1.10 s | 1.09 s | 209 ms | 204 ms |
| Skills | 1.21 s | 1.20 s | 208 ms | 206 ms |
| Achievements | 1.08 s | 1.07 s | 208 ms | 199 ms |
| Contact | 1.05 s | 1.02 s | 196 ms | 210 ms |
| Resume | 1.02 s | 1.02 s | 207 ms | 199 ms |

**Lighthouse,** 3 runs for each page and version: Accessibility 100 and CLS 0 everywhere. LCP 0.91 s on Home and 1.06 s on five other pages, both as before. On the two pages whose largest element is a picture, its estimate is higher (5 runs): Projects 3.92 s instead of 3.67, RepoGrade 3.79 instead of 3.46. When these pages are really loaded slowly, the picture appears at the same time as before, see the table. Lighthouse adds up every script that arrives before the picture, and there is one more now, and 6 KB more. With HTTP/2, which the live site uses, the estimates were 2.78 instead of 2.56 s and 2.48 instead of 2.53.

**Loader.** It was not touched, and its test passes. Steps without a new picture on the slowed processor: loader 17.4 %, before 15.1. Single runs of the same build go from 10.9 to 22.1. Cards 1.7 %, before 1.7.

**Frames,** counted as in the motion section below. Share of steps without a new picture:

| What happens | Before | Now |
| --- | --- | --- |
| Scrolling Home, Projects, Skills | 0.0, 0.0, 0.0 % | 0.0, 0.0, 0.0 % |
| Swiping Home, Skills, About, RepoGrade | 0.4, 0.0, 0.0, 0.7 | 0.0, 0.0, 0.0, 0.8 |
| Page change with a mouse, with a finger | 10.5, 33.5 | 10.8, 31.8 |
| The mouse on the large form | 0.2 | 0.0 |
| Opening and closing a skill | 19.1 | 14.4 |
| Filtering the skills | 13.6 | 13.7 |
| Through the projects on Home, finger and mouse | 1.4, 0.7 | 1.0, 0.7 |
| The filters on Home | 10.8 | 9.2 |
| Opening a project and going back, mouse and finger | 20.3, 21.9 | 21.7, 22.4 |
| Switching between light and dark | 17.0 | 11.9 |
| Another palette | 11.9 | 11.1 |
| Two photos, one after the other | – | 21.8 |

- **Longer tasks, on the slowed processor.** Opening a project with the mouse: 181 ms instead of 164. Opening the first skill: 208 to 214 ms, once 293, instead of 193 to 219. Closing is not slower. The wall has 7 % more parts, and Chrome works out the style of every part when a dialog opens.
- **A slip while measuring.** The helper that keeps the test programs out of Windows' power-saving mode did not cover the server of the new build during the loading runs and the first Lighthouse runs. So these values of the new build are, if anything, too high. The 5 runs above were made with both at full speed.

### 5. Open

- Rows 31 to 36 on a real phone. The share sheet, the camera and the weight of the letters on an iPhone cannot be tried on a computer.
- Lighthouse's estimate for Projects and RepoGrade, see above.
- Fonts that come clearly after the first picture, in Safari and Firefox. Older than this branch. The script for late fonts works only in Chrome, because the other two report such a font as failed. In Safari's engine the text then changed while it was visible, and Firefox's kept the stand-in until a reload. It takes a line that stalls, so it should be rare.

## Round typeface (24 December 2026)

On the branch `m3e-type`, from `m3e-color` (`a6236e8`). Not merged and not deployed. The row for a real phone is 30 in `DEVICE_TEST_SHEET.md`.

### 1. What changed

Titles, headings and key numbers are in Google Sans Flex with fully round letter ends, instead of Manrope. The small text stays in DM Sans. The rules are in `M3E_RULES.md`, "Type".

- **Why two typefaces.** Material 3 asks for an expressive one in display and headline styles and a plain one in body and label (m3.material.io/styles/typography/type-scale-tokens and /applying-type, read on 24 December 2026). With the round headings in place, changing the small text too was almost invisible, and it would have brought new line breaks everywhere.
- **Our own cut of the font, 24.1 KB** (Manrope: 24.8 KB). The ready-made file has 71 KB and is only round where the browser supports a special font setting. In ours the roundness is part of the letters, so every browser draws it. It holds the weights 400 to 800 and the plain Latin letters. Its drawing grid is the usual 1000 units instead of 2000, which saves a tenth and cannot be seen. `portfolio/scripts/heading-font.py` makes it, and also the copy inside `offline.html`. The license is beside the font.
- **New weights: 550, 750 and 800** (before: 600 to 650, 750 and 800). The strokes of Google Sans Flex are much thicker at the same number: its 500 is as bold as Manrope's 600. So page titles stand out more now, and the headings below them stay calm.
- **Letter spacing in three tokens.** 50 single values in the pages are gone.

### 2. What the wider letters needed

| Where | Problem | Now |
| --- | --- | --- |
| Hero shape on Home | "thoughtful." reached 37.0 % of the shape's size from its middle. The narrowest outline leaves 37 % | The words are 4 % smaller and reach 35.7 % (before: 35.8 %) |
| Clock on Home | The room kept free for the time was too small, so the time zone would have jumped when the time appears | 7.5 digits wide instead of 6.4 |
| Shape beside "Achievements." on a 320px phone | It shrank from 35 to 23px | 33px: the gap is 8px instead of 16 below 380px |
| Printed résumé | Its headings became too heavy | 550 instead of 700. Still two pages |
| Offline page | A returning visitor would have kept the old one | The cache version is `v5` |

The loader is unchanged. Its number was drawn in DM Sans before and still is, because one of the two font names in its rule does not exist.

### 3. Results

**Checks.** 188 unit tests, lint, types, build. The responsive suite in 18 parts, three at a time: all pass, one of them (the intro check) only on its own in the second round, because Windows had slowed the tests down (see "Loading"). The loader test passes: 13.6 % and 1.7 % of the steps without a new picture on the slowed processor (loader and pass), before 15.1 % and 1.8 %. The WCAG 2.2 A and AA rules on 13 pages, light and dark, 390 and 1440px: no finding.

**Nothing moves.** 9 pages at 390, 768 and 1440px, with the fonts on time, 1.2 seconds late and missing, and Home with the loader: 87 page loads, done twice. No font moved anything. The one shift was the loader's own, see below.

**Nothing breaks.** 10 pages at the same three widths are as tall as before, with one exception: on a phone, one heading on About fits on one line now. No word is cut off, and no page is wider than the screen, down to 320px.

**By eye.** Every kind of page at 390 or 1440px, six of them also at 768 and Home and Achievements at 320px, some in light, some in dark or in Berry. Also the search, the preview, the skill list, the More sheet, the color picker, the printed résumé and the offline page. In Chrome and Firefox it looks the same. The Safari engine for Windows draws the round letters and the right widths, but no font weight at all, not even in the small text and not before this change either. So the weights on an iPhone are not checked.

**Seen on the way, not changed.** On an overloaded computer the shape of the loader can jump by 38px, because the lower half of the loader arrives one picture later. The build before does it just as often (2 of 80 overloaded visits, now 3 of 80). In 60 visits at normal load it did not happen.

**Loading.** Accessibility 100 and CLS 0 in every run. Every difference in the time of the largest element is smaller than the difference between two runs of the same version. A visit loads 0.8 KB less font than before.

| Median | LCP before | LCP now | Longest task before | Now |
| --- | --- | --- | --- | --- |
| Home, Lighthouse | 0.91 s | 0.91 s | 163 ms | 161 ms |
| Contact, Lighthouse | 1.06 s | 1.06 s | 157 ms | 194 ms |
| Achievements, Lighthouse | 1.06 s | 1.06 s | 159 ms | 185 ms |
| Home, slow processor | 1.39 s | 1.42 s | 267 ms | 297 ms |
| RepoGrade, slow processor | 1.15 s | 1.15 s | 224 ms | 206 ms |
| About, slow processor | 1.08 s | 1.05 s | 194 ms | 198 ms |

- Lighthouse: 2 to 3 runs per page and version, because only 16 of 27 ran on a quiet computer at full speed. Slow processor: 8 loads each, really 4 times slower, with 1.6 Mbps.
- Frames while scrolling and on page changes were not measured again: no motion has changed.
- **How to measure on this computer.** When another window is in front, Windows runs the tests in its power-saving mode, at under half the speed. That made the loader test miss a limit once, and it had looked like heat before. The numbers above were measured with that mode switched off for the test programs.

### 4. Open

- Row 30 on a real phone, above all on an iPhone.
- The loader's number keeps the small-text font. To change it, the font name in `.intro-loader-number` in `app/globals.css` has to be `var(--display)`, and its column width has to be measured again.

## Color, fields and chips (24 December 2026)

On the branch `m3e-color`, from `m3e-motion` (`bb74d96`). Not merged and not deployed. The rows for a real phone are 27 to 29 in `DEVICE_TEST_SHEET.md`.

### 1. Every project has its own color

A card, its quick preview, its page and the "Next project" card share one color. So do the small icons of a project in the list of concepts, in a skill's list and in the search.

| Project | Source color | From |
| --- | --- | --- |
| RepoGrade | `#65D0EC` cyan | Its picture |
| Hindsight | `#AD63FB` purple | Its picture |
| PlayHub | `#677D6E` green | The floor of the court in its picture |
| BD Buildcon & Bhumi | `#458CCE` blue | Its picture |
| API Traffic Optimizer | `#E07B39` orange | Our choice: no picture, no site |
| LearnFlex | `#EAB308` yellow | The accent of its live site. Its blue would repeat the card beside it |
| Mann Beauty Studio | `#864B4C` dark red | Its live site |
| MeetOS | `#5B64EC` indigo | Between the blue and the violet of its picture |
| WanderStay | `#7E9B3A` olive | Our choice: no picture, no site |
| Hydrogen Ecosystem Map | `#35A09A` teal | Our choice: a concept |
| RobustVision | `#C163A1` pink | Our choice: a concept |

- **How.** `npm run colors` makes `styles/project-colors.css` from `accentSeed` in `content/projects.ts`. Only the hue counts; tone and chroma are the same for all. A test compares the file with the data, so a forgotten run fails.
- **An older version of this was in the code**, but no project used it. It would have written 74 values into every card, and it brought Google's color library to Home. It is gone, so Home loads 20 KB less script (zipped: 306 to 286 KB). The colors cost 0.7 KB of styles.
- **Contrast**, worst of 11 projects × 2 themes × 5 palettes × every state: small text 5.0:1, words on a pressed button 4.6:1, outlines 3.3:1.
- **Tried and dropped:** stronger colors (louder than the rest of the page), weaker ones (dull), a panel in a second tone behind the shape, and tinted panels on the project page (they looked dirty in light).
- **`primary` is tone 33 in light, not 40.** At 36, the words of a pressed button under the light that follows the mouse had 4.36:1.

### 2. Google's 2026 text field and filter chip

The values are in `M3E_RULES.md`. Sources: m3.material.io/components/text-fields/specs and /chips/specs, and Compose Material 3 (`TextFieldDefaults.kt`, `ChipsTokens.kt`), read on 24 December 2026.

Found while looking at it closely, and fixed:

- The handle that makes the message field larger lay outside the round corner in Chrome and Firefox. The text area has clear edges now.
- Under the mouse, the usual 8% tint gave a field exactly the color of the form, so it vanished. It shows a hint of its ring instead. The white chips on Skills and Achievements had the same problem before this change; they show their edge now.
- Google's red container would give the error words 2.3:1 in the four seed palettes. Ours is a 20% tint: 4.9:1 at the lowest. At 12% it could hardly be told from the form.
- The new field has no line. Visitors who ask their system for more contrast get an edge.
- Windows' contrast themes painted the clear edges of the message field, over its label. They have the color of the page there now.
- With reduced motion, a field that the browser had filled in turned the browser's blue (older than this change). It keeps the color of the form's other fields now.

### 3. Results

**Checks.** 188 unit tests, lint, types, build. The responsive suite in 18 parts, three at a time: all pass, one of them (the intro check) only on its own, as before. New in it: a project keeps its color from its card to its page, and the next project has another one. The WCAG 2.2 A and AA rules on 13 pages, light and dark, 390 and 1440px: no finding.

**By eye.** Home, Projects, four project pages, the preview and the form (at rest, in use, with errors) at 390, 768 and 1440px, light and dark, in Default, Lagoon and Berry, with and without motion. The search in light and dark. Cards, a project page and the form in the engines of Safari and Firefox. The form with more contrast, with forced colors and filled in by the browser.

**Loading.** Accessibility 100 and CLS 0 in all 32 Lighthouse runs. In Lighthouse the LCP of Projects and RepoGrade differs by up to a second from run to run, so these two were loaded on a processor that is really 4 times slower, with 1.6 Mbps, 6 times each. Every difference here is smaller than the difference between the runs.

| Median | LCP before | LCP now | Longest task before | Now |
| --- | --- | --- | --- | --- |
| Home, Lighthouse | 1.55 s | 1.56 s | 414 ms | 418 ms |
| Contact, Lighthouse | 1.07 s | 1.07 s | 528 ms | 426 ms |
| Projects, slow processor | 1.57 s | 1.54 s | 636 ms | 523 ms |
| RepoGrade, slow processor | 1.54 s | 1.59 s | 638 ms | 656 ms |

**Frames,** counted as in the motion section below. Share of steps without a new picture:

| What happens | Before | Now |
| --- | --- | --- |
| Going through the form and sending it empty | 22.9 % | 22.7 % |
| The mouse over the cards | 13.9 | 10.4 |
| Opening a card and going back | 48.7 | 48.7 |
| The filters on Home | 10.9 | 10.7 |
| Scrolling Home, Projects | 0.0, 4.0 | 0.0, 3.5 |
| Swiping Home, Projects | 1.5, 0.3 | 0.8, 0.0 |
| Changing the theme on Projects | 34.5 | 35.0 |
| Changing the palette on Projects | 25.2 | 24.9 |
| Searching | 34.3 | 34.3 |

- After 4 runs, opening a card and swiping on Home looked worse than before. After 9 runs each, they do not: the computer had become slower in between.
- Changing the theme on Projects (9 runs, one left out because another program was busy) takes a little more work now, because every card has its own colors: 746 ms of blocked time on the slowed processor, before 692. No more steps are lost, so it stays.
- The check of the learning path on Skills failed twice while other parts ran beside it. It filtered the list first, and a short list brings the path onto the screen. The test looks at the path first now; the page is unchanged.

### 4. Open

- The rows 27 to 29 on a real phone.
- Four colors are our choice. To change one: edit `accentSeed` in `content/projects.ts`, then `npm run colors`.

## Motion (23 and 24 December 2026)

On the branch `m3e-motion`, from `m3e-release` (`63a9cc5`), because `main` did not have the release work yet. Not merged and not deployed to production. The rules, the shared parts and a list of every effect are in `M3E_MOTION.md`. The rows for a real phone are 12 to 26 in `DEVICE_TEST_SHEET.md`; none is filled in yet.

**How frames were counted.** Share of the steps of a 60 Hz screen that wanted a new picture and got none. Processor 4 times slower, idle computer, old and new build in turn, median. Where a cell has two values, the build was measured twice.

### 1. One change that is not motion

Commit `486c54b`. In the redesign, not on the live site, the pictures of 7 of 9 project cards lay over category, title and summary in Chrome below 600px, and in Safari from 768px. A card that the browser may skip cannot use `subgrid` rows, and Safari needs a width on a picture with an aspect ratio. The responsive suite checks it now. `git revert 486c54b` takes it out again.

### 2. Shared parts and the shell

| Motion | Before | Now |
| --- | --- | --- |
| Page change with a mouse | 74.6 % | 73.6 % |
| Page change with a finger | 41.8 | 34.2 |
| More sheet, open and close | 10.8 | 7.7 |
| Search, open and close | 28.9 | 28.2 |
| Theme | 58.6 | 60.7 (mean 62.3 and 62.8) |
| Palette | 52.6 | 47.2 |
| Dragging a sheet | 1.1 | 2.8 (mean 2.7 and 2.3) |
| Header while scrolling | 2.3 | 2.2 |

These were measured without the graphics card, which makes every value higher. With it, see section 10.

Simplified by the stop rule:

- **Dialog that grows:** 5.3 % against 1.8 before. It is measured in the click, and only its box moves.
- **Page change:** its direction was an inherited value on the root and restyled the whole page. Longest task 312 ms, now 207, before 206.
- **Dragged sheet:** a script per frame dropped 21 %. The browser plays the spring now.
- **Theme circle:** 500 ms dropped 63 %. Back to 380 ms.

Found and fixed:

- Safari's engine crashed on every page change when the hidden navigation changed just before it.
- After a thrown sheet, the next tap was lost. In the build before too.
- Turning back to the current page while another one loads could still end on the other page.
- `html:has()` rules restyled 85 elements twice per tap. In the build before too.

### 3. Home

| Motion | Before | Now |
| --- | --- | --- |
| Wheel over the whole page | 0.0 % | 0.0 % |
| Hero shape: press and choose | 0.0 | 0.0 |
| Mouse over a project card | 1.1 | 1.0 |
| Swipe on a phone | 0.1 and 0.3 | 0.6 and 0.3 |
| Category filter | 16.3 and 16.0 | 15.8 and 16.1 |
| 3D pass, open and close | 60.6 | 59.2 (the 3D drawing itself) |

- **Reveals on a scroll timeline** dropped 23.5 %, because every waiting item is restyled on every frame. They run on time now.
- **The turning shape** as `rotate` on the element needed 22 layers instead of 5. Now the points of its outline turn.
- **Number shapes** that morphed during the scroll dropped 9.8 %. They wait until the page rests.
- **Fixed:** with a mouse, the pressed shape never appeared, and it stayed after a second tap. In the build before too.

### 4. Projects

| Motion | Before | Now |
| --- | --- | --- |
| One filter and back | 14.9 % | 12.1 % |
| Four quick filters | 19.5 | 4.0 |
| Typing in the search | 26.3 | 4.7 |
| Preview, open and close | 9.3 | 9.8 |
| The same on a phone | 7.5 | 6.5 |
| Mouse over cards and rows | 0.0 | 0.0 |
| Wheel over the whole page | 0.0 | 0.0 |
| Swipe on a phone | 0.7 and 0.4 | 0.1 and 0.1 |

- **Row icons** with a script for each shape dropped 2.2 %. With CSS alone: 0.
- **Fixed:** the build shortens `350ms` to `.35s`, and the filter motion read that as 0.35 ms. So cards jumped, and the entrance after "back" was never seen in the redesign.
- **Fixed:** Escape and the arrow keys did nothing in the category menu in Safari.
- **Known, not changed:** opening an address with a filter in it moves the list once after loading (CLS 0.41, before 0.45).

### 5. Project pages

| Motion, missed steps at the start + during it | Before | Now |
| --- | --- | --- |
| Card opens into its page | 3.5 + 0 | 0 + 6 |
| Back to the card | 13.5 + 0 | 12 + 1 |
| Next project | 7 + 1 | 0.5 + 5.5 |
| Card opens, phone | 0 + 0 (no motion before) | 0 + 5 |
| Picture into the viewer and back | 10.4 % | 10.4 % |

- At real speed both builds miss 0 to 2 steps. The card motion on phones is new, so it costs something at a quarter of the speed. It stays.
- **A page change has two steps now.** React draws the new page first, and only the swap stops the screen.
- Every page except Home starts with about 47 KB less JavaScript: the old page transition brought a large part of Framer Motion along.

Found and fixed, all of it older than this branch:

- **"Back" to an entry made by a section link** changed the address but not the page, on phones. On the live site too.
- **"Back" could open another place:** 999px off on Home on a phone, 1212px at 768px. Sections that nobody has seen yet only have a guessed height. Now the place is a card or a section, and it is right to the pixel (90 checks, commit `218bdc9`). The live version always opens the top of the page.
- **Vibration and sound for changing tabs** never played. On the live site too.
- The footer counted as a layout shift of 0.17 on "back".
- After a page was chosen in the More sheet, the focus stayed on "More".

### 6. About, Skills, Achievements

| Motion | Before | Now |
| --- | --- | --- |
| About: wheel, down and up | 0.0 % | 0.0 % |
| About: swipe | 0.0 and 0.0 | 0.0 and 0.1 |
| Skills: chip opens and closes | 18.9 and 18.5 | 18.6 and 17.8 |
| The same on a phone | 13.1 and 11.4 | 10.5 and 5.7 |
| Skills: category and back | 23.0 and 23.3 | 14.1 and 16.3 |
| Skills: four quick categories | 22.5 and 21.8 | 5.8 and 5.8 |
| Skills: search | 43.5 and 43.5 | 10.3 and 9.3 |
| Achievements: the ring grows | 1.2 and 0.0 | 0.9 and 0.0 |
| Achievements: four difficulties | 10.7 and 10.2 | 8.5 and 7.6 |
| Achievements: the calendar comes in | 0.0 and 0.0 | 0.0 and 0.0 |
| Achievements: mouse over the calendar | 26.3 | 0.0 |

- **Timeline:** the line is CSS alone. An observer marks the shapes at the same place of the screen, because in Safari and Firefox a scroll timeline starts no spring.
- **Color:** the filled line on About and the path on Skills have the primary color. They were gray.
- **Calendar:** weeks that each move on their own dropped 2 to 8 %. One soft edge moves over the chart instead: 0.
- **Numbers that change** are pushed out by the new one. Fading them left too little contrast for a moment (1.5 : 1).
- **There are no language bars** in the redesign, only names and numbers. The three difficulty bars grow.
- **The roadmap** fills from "practicing" to the current stage and no further.
- **The arrow keys** move from day to day in the calendar. Before, they only scrolled it.

Found and fixed:

- **A double click on a skill chip** closed the list again or opened a project (8 of 10 chips). The quick preview had the same fault. Older than this branch. Every dialog ignores the second half of a double click now.
- **A tap on a section link** ran the mark through all sections in between, on phones (8 of 9 taps).
- The diamond outline started at another point than all other shapes, so every change to or from it turned and shrank on the way.
- A group on Skills that came back halfway started 15 to 27px too small.

### 7. Contact, Resume, 404 and offline

Tested with made-up answers inside the page. No message was sent.

| Motion | Before | Now |
| --- | --- | --- |
| Sending until the result, 1440 and phone | 0.0 % | 0.0 % |
| A failure, 1440 | 0.0 | 1.2 (one step; the way back to a button is new) |
| Four errors at once | 2.1 | 1.3 |
| Five fields one after the other | 3.3 | 3.3 |
| Six topics | 0.0 and 0.0 | 0.7 and 0.0 |
| 404 and offline: lean and two presses | 0.0 | 0.0 |

- **The send button** is cut to a circle and does not get narrower, so nothing around it moves. The result starts exactly on that circle.
- **Resume** needed no change. On paper it is the same as before, except for the new CGPA.
- **Fixed, older than this branch:** an error made the form up to 83px shorter on phones. "Send Another Message" lost the focus. "Sending..." was cut off at both ends. In high contrast mode the loading indicator could not be seen.

### 8. Everywhere

- **Under a finger** (`4d20934`, `8d511e5`): buttons, cards, section links, buttons in sheets and palette colors jumped to their pressed look or kept their corners. All of them use the springs now.
- **Reduced motion** (`bbbc522`): the rule for the whole site gave everything a transition of 0.01 ms. So each change came one frame late, and the bottom bar came back in four pieces. There is no transition at all now.
- **Shapes that lean** (`5fb4e9b`) jumped up to 9px from place to place. They glide now.
- **CGPA:** 8.5 everywhere (`940b049`).

### 9. Effects taken out at the end

Every effect was listed page by page. These repeated what something beside them already says:

- the arrow on project cards
- the badge on pictures that grew
- the arrow on links to a document
- the change of the large shape at the top of a page under a passing mouse (Home, Projects, project pages, About, Skills, Achievements)

**Found while filming, and fixed:** at every new number, a phone's page was wider than the screen for 350 ms, and the bottom bar jumped down by up to 269px and back. The number that leaves was drawn in a box that is much too wide. It could not be seen, but the page counted it. The same happened on tablets when a filter made a project card wider, there in the build before too. Both are gone, and the responsive suite now watches every phone page for it, frame by frame.

### 10. Final comparison

24 December 2026, the live version (`main`, `eab5fbd`), the build before the motion work (`63a9cc5`) and this branch (`0dba8bc`) in turn, 5 runs per page and build, idle computer, processor 4 times slower, with the graphics card. The first value counts steps with nothing new, the second steps in which some part of the picture came late.

**Frames, in %**

| Motion | Live | Before | Now |
| --- | --- | --- | --- |
| Wheel, Home | 1.8 / 4.1 | 0.0 / 0.0 | 0.0 / 1.2 |
| Wheel, Projects | 0.6 / 1.2 | 0.0 / 0.0 | 0.0 / 0.0 |
| Wheel, About | 1.3 / 5.7 | 0.0 / 0.0 | 0.0 / 0.0 |
| Wheel, Achievements | 0.0 / 5.3 | 1.8 / 1.8 | 0.6 / 0.6 |
| Wheel, RepoGrade, Skills, Contact, Resume | 0.0 / 0.0 | 0.0 / 0.0 | 0.0 / 0.0 |
| Swipe, Home | 0.6 / 2.2 | 0.0 / 0.0 | 0.0 / 1.7 |
| Swipe, Projects | 0.0 / 2.1 | 0.0 / 1.4 | 0.0 / 1.9 |
| Swipe, RepoGrade | 0.0 / 1.7 | 0.8 / 0.8 | 0.0 / 2.9 |
| Swipe, About | 0.0 / 0.4 | 0.0 / 0.0 | 0.0 / 0.6 |
| Swipe, Skills | 0.0 / 0.0 | 0.0 / 0.0 | 0.0 / 0.6 |
| Swipe, Achievements | 0.0 / 3.9 | 0.0 / 1.6 | 0.0 / 1.7 |
| Swipe, Contact | 0.0 / 1.2 | 0.0 / 0.0 | 0.0 / 0.0 |
| Swipe, Resume | 0.0 / 0.6 | 0.0 / 0.6 | 0.0 / 0.0 |
| Four page changes with a mouse | 15.7 / 33.3 | 14.8 / 25.5 | 7.4 / 13.4 |
| The same with a finger | 48.1 / 63.8 | 60.5 / 68.3 | 49.4 / 57.7 |

No long task while scrolling. In the four page changes there are 5 with a mouse (live 12, before 8) and 13 with a finger (21 and 23). The longest: 105 ms (110 and 85) and 174 ms (171 and 187).

**Lighthouse, mobile.** Live, before, now:

| Page | Performance | LCP, s | TBT, ms | Longest task, ms | Size, KB |
| --- | --- | --- | --- | --- | --- |
| Home | 99, 100, 99 | 1.06, 0.91, 0.91 | 126, 75, 105 | 154, 169, 184 | 760, 693, 613 |
| Projects | 88, 88, 89 | 3.92, 3.91, 3.70 | 58, 55, 102 | 157, 155, 203 | 685, 655, 474 |
| RepoGrade | 100, 90, 91 | 1.21, 3.62, 3.44 | 54, 56, 58 | 155, 159, 165 | 655, 624, 463 |
| About | 99, 99, 99 | 1.21, 1.06, 1.06 | 103, 117, 143 | 157, 162, 193 | 558, 546, 417 |
| Skills | 100, 99, 99 | 1.21, 1.06, 1.06 | 56, 127, 114 | 177, 170, 192 | 608, 590, 550 |
| Achievements | 99, 99, 100 | 1.21, 1.06, 1.07 | 114, 111, 75 | 161, 161, 200 | 561, 555, 399 |
| Contact | 100, 99, 99 | 1.21, 1.06, 1.06 | 58, 115, 116 | 157, 161, 198 | 578, 568, 399 |
| Resume | 100, 99, 99 | 1.21, 1.06, 1.06 | 60, 109, 149 | 160, 156, 202 | 594, 564, 521 |
| 404 | 99, 99, 100 | 1.06, 0.91, 0.91 | 111, 109, 71 | 159, 155, 160 | 564, 563, 432 |

- **Accessibility:** 100 in all 135 runs. **CLS:** 0.
- **LCP:** the same as before or faster. Projects and RepoGrade are above 3 s in Lighthouse only, as explained in Phase 54.
- **"No longer long tasks" is not met in Lighthouse.** The longest task at loading went from about 160 to 200 ms. It is the start of Next.js and React, from the same file in all three builds. Our script is smaller now, so it is often there already when they start, and two steps run as one. None of our modules takes more than 0.25 ms there, and all scripts together take 34 ms on Resume, before 42.
- Lighthouse only calculates a slow phone. **On a processor that is really 4 times slower** (6 Mbps, 7 loads), the longest task is about as long as on the live site:

| Page, longest task (range) and all long tasks together, ms | Live | Before | Now |
| --- | --- | --- | --- |
| Home | 207 (201–219), 419 | 194 (147–242), 373 | 206 (202–229), 434 |
| Projects | 197 (184–215), 392 | 212 (185–223), 262 | 218 (209–233), 327 |
| About | 246 (149–447), 343 | 197 (177–368), 295 | 223 (185–385), 239 |
| Resume | 207 (173–232), 328 | 202 (174–219), 340 | 214 (207–238), 214 |

- **After the last fixes**, three pages and the page changes were measured again against the build before. The computer was in its slow state, so only the comparison counts. Steps with nothing new: page changes 29.9 % (before 31.0), with a finger 50.4 (59.9), scrolling 0 to 2.1 (0 to 2.6). While swiping, some part came late in 1.3 to 3.1 % of the steps (0.4 to 2.1). The longest task of the page changes was longer (316 ms, before 228), but there were fewer (14, before 26). Cutting the app at the edge of the screen makes no difference: 308 ms with it, 293 without. Lighthouse on Home, Projects and Achievements, 3 runs each: Accessibility 100, CLS 0, Performance 73, 67 and 71 (before 71, 55 and 74), LCP 1.19, 4.76 and 1.13 s (before 1.31, 4.98 and 1.11).

### 11. Checks

- 185 unit tests, lint, types, build, the loader's own test.
- The responsive suite in 18 parts: all pass. New in it: ways back, preview into the page, focus after the More sheet, vibration once per tab, quick filters, the timeline in both directions, skill chips, the ring and the section links, sending as one object, a finger on a button and on a card, no title under its picture, and no page wider than the screen.
- Accessibility rules (WCAG 2.2 A and AA): 52 checks on 13 pages, light and dark, 390 and 1440px, no finding.
- Mouse, touch, keyboard, reduced motion, rapid input, back and forward, at 390, 768 and 1440px, in Chromium, Safari's engine and Firefox.
- Every control on every page and in every dialog under a finger, frame by frame: none jumps.
- Going back lands on the same place, 0px off at 10 places each in Chromium (390px), Safari's engine (768px) and Firefox (1440px). One run on a busy computer was 20px off on About. Three repeats did not show it again.
- Videos of each page's standout, page changes, the filter sheet and going back, at 390 and 1440px, are in `SEND/motion-videos` on this computer, not in the repository.

### 12. Our own choices

- **Toasts** may stand on top of each other, two at most, as asked. Material shows one at a time.
- **Pages move in navigation order**, 12px. Material uses a plain fade.
- **The theme options and the skill types give way** to each other. In Material only standard groups do that.
- **Reveals run on time**, not on a scroll timeline, because of the stop rule.

### 13. Open

- No row of the phone sheet is filled in. The motions were only tested with simulated touch. The preview asks for a Vercel login, so sign in on the phone first.
- In Safari before 26.2 and Firefox before 147, going *forward* has no motion. In browsers without scroll timelines (Safari before 26, Firefox before 159) the hero shape and the clover do not turn, and the timeline is filled from the start.
- A filter in the address moves the list once after loading (CLS 0.41). Older than this branch.

## Phase 54: release preparation (23 December 2026)

On the branch `m3e-release`. Not merged and not deployed to production.

### 1. Saved

Commit `c75ff08` holds all the work up to here, with `content/project-capture-status.json` and the sized project images. It was checked first for `.env` files, keys, evidence folders and build output: none. GitHub Actions passed every step.

### 2. Default palette

| Role | Light, before | Light, now | Dark, before | Dark, now |
| --- | --- | --- | --- | --- |
| `surface-container-low` | `#F0EDE6` | `#F5F2EC` | `#2D2935` | `#26232D` |
| `surface-container` | `#F0EDE6` | same | `#2D2935` | same |
| `surface-container-high` | `#F0EDE6` | `#EBE6DD` | `#2D2935` | `#36313F` |
| `surface-container-highest` | `#F0EDE6` | `#E6E0D5` | `#2D2935` | `#3F3A4A` |

- The violet and lime accents are unchanged. Two quiet text and line colors are a little darker in light, to keep AA on the darker steps.
- Outlines that only made up for the missing steps are gone from tags, close buttons and tonal cards.
- axe: 226 runs on every page, with dialogs, light and dark, at 390 and 1440px: no problems.

### 3. Speed

Lighthouse 13.6 mobile, 5 runs per page and version, in rotating order. Each run waited until the computer was idle. Values are the median, with the range in brackets. "Phase 52" is `3560533`, "Phase 53" is `eab5fbd`, "Branch" is `336941a`.

| Page | Version | Performance | LCP, s | TBT, ms |
| --- | --- | --- | --- | --- |
| Home | Phase 52 | 99 (68–99) | 1.06 (1.06–1.25) | 123 (122–3844) |
| | Phase 53 | 99 (70–99) | 1.06 (1.06–1.12) | 137 (127–2236) |
| | Branch | 100 (77–100) | 0.91 (0.91–1.04) | 89 (59–881) |
| Projects | Phase 52 | 100 (72–100) | 1.21 (1.21–1.30) | 62 (53–1915) |
| | Phase 53 | 86 (53–87) | 4.08 (4.07–5.04) | 82 (74–2105) |
| | Branch | 88 (51–89) | 3.97 (3.77–5.06) | 58 (54–3073) |
| RepoGrade | Phase 52 | 100 (73–100) | 1.21 (1.21–1.29) | 61 (55–1797) |
| | Phase 53 | 100 (100–100) | 1.21 (1.21–1.21) | 56 (48–77) |
| | Branch | 84 (55–90) | 4.38 (3.66–4.49) | 104 (56–2434) |
| Achievements | Phase 52 | 100 (100–100) | 1.21 (1.21–1.21) | 56 (49–63) |
| | Phase 53 | 99 (99–99) | 1.21 (1.21–1.21) | 112 (99–118) |
| | Branch | 100 (100–100) | 1.06 (1.06–1.06) | 53 (52–57) |

- **The bad ends of the ranges are the computer.** It sometimes runs at under half its speed. Lighthouse's own speed index was 650 to 850 in those runs, and about 2,280 in the others. All three versions were hit.
- **Home and Achievements** are a little faster than before.
- **RepoGrade scores lower on this branch, and Projects since Phase 53.** The largest item used to be text. Now it is the project picture at the top of the page. Lighthouse does not wait for a slow connection, it calculates one, and it puts a picture behind every script that loads before the first paint. It does not do that to text. The picture is 14 KB, is in the HTML, has high priority and arrives in the first group of files.
- **Real loads, slowed down for real** (1.5 Mbps, long delays, processor 4 times slower, 5 loads each, final code):

| Page | Phase 52, LCP | Phase 53, LCP | Now, LCP |
| --- | --- | --- | --- |
| RepoGrade | 2.11 s (1.97–2.45) | 1.92 s (1.78–1.98) | 2.03 s (2.00–2.06) |
| Projects | 1.95 s (1.86–2.05) | 2.03 s (1.96–2.06) | 1.99 s (1.98–2.03) |

- So a visitor waits about 0.1 s longer on RepoGrade than in Phase 53, because the picture now loads first instead of last. It was kept: without it, the top of the page would be empty at first. Drawing the picture in step with the text (`decoding="sync"`) was tried and did not help.
- **The final code was measured again**, 60 more runs. In the 22 runs at full speed it gave the same values as the table. The other 38 were in the slow state.

### 4. Content

- **Featured:** Home and Projects show the same 8 projects in the same order. API Traffic Optimizer has a "Prototype" label in its own color on both.
- **Categories:** 5, before 9 and "Without a category".

| Now | Before |
| --- | --- |
| Web & mobile apps | Sports booking, DBMS project, Progressive web app, Learning project. Without a category: Peer Skill Swap, Pocket NoticeBoard, Receipt Scanner, Flight booking frontend, GoBooking |
| Websites | Corporate websites, Interactive portfolio. Without a category: Agrisetu |
| Developer tools | Developer tooling, Backend optimization. Without a category: NexShell |
| AI | Local AI. Without a category: RobustVision / Privacy Lens, AI Optimizer |
| Climate & energy | Without a category: Coastal Blue Carbon, Hydrogen Ecosystem Map, Green Hydrogen Credits |

- The old names still work in search and in old filter addresses.
- **Resume:** every "View Resume" and the search action open `/resume`. The link to the second resume is gone.
- **Concepts with only a name:** Coastal Blue Carbon, Green Hydrogen Credits, Peer Skill Swap, Pocket NoticeBoard and Receipt Scanner stay in the list, without a link. Their old addresses go to `/projects`, with a temporary redirect, so a page can come back. The sitemap has 11 projects, before 16.
- **Internal labels visitors could see:** five prototype rows on Projects ("Unverified", "Needs review") and their quick previews, the introduction of "Explorations & Ideas", the "Open resume" result in search ("Unverified link"), and NexShell in the skill dialog ("Under review"). Four more places had the words ready but never showed them: the status line of a project page, the footer links, the spoken label of Home's GitHub button, and project rows in search. All are gone, and a test looks for them.
- **Mann Beauty Studio:** its sign-in screenshots are deleted from the site. It shows its shape. Home now uses the same shape panel as Projects for every project without a picture.

### 5. Finish

- **Tooltip:** one component for the whole site. It opens on hover, keyboard focus and a long press, stays open under the pointer, and closes with Escape. No `title` attribute is left. The time zone on Home is visible text now.
- **Reset button** of the color picker: the shared tonal button, with a shared look for disabled buttons.
- **Fixed on the way, already on the live site:** the rule that lets browsers keep project pictures for a year also matched the project pages. A visitor could keep an old page for that long. Only the pictures have it now, and the service worker always asks the server for a newer page.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 151 of 151 pass |
| Responsive suite, all 15 parts | Pass. Three expectations were updated: the category "Developer tools" twice, and 8 featured cards instead of 7 |
| axe, 174 runs on eight pages and their dialogs | No problems |
| `npm run test:loader` | Passes on GitHub. On this computer one of its limits failed twice: hovering a card with a 4 times slower processor dropped 11% of the frames, and 5% is allowed. Side by side, this build dropped 9.7%, the palette commit 9.5% and Phase 53 17.5%, so the computer was slow, not the card |
| GitHub Actions, commit `5e8e697` | Every step passed |

## Clean-up (23 December 2026)

- **Screenshots removed.** The folder `M3E_EVIDENCE` (1,404 images, 161 MB) was moved to the Recycle Bin. The sections below still name its subfolders, as a record of what was compared.
- **Old build output removed.** `portfolio/.next` was built again from the current code: 87 MB, before 432 MB.
- **Old test recordings removed.** `portfolio/artifacts` (3,047 files, 491 MB, ignored by git) was moved to the Recycle Bin. `MOTION_LOG.md`, `MOBILE_LOG.md` and other older logs still name files in it. The test scripts create the folder again when they need it.
- **Unused code removed:** `persistDefaultColorChoice`, `isDynamicColorRecord`, `readDynamicColorRecord`, `readStoredColorRecord`, `getProjectsForSkill`, `setDiskCacheEnabledForTests`, the types `RoadmapTopic`, `CraftsmanshipSnippet` and `AboutPrinciple`, the styles `m3-tag--round`, `m3-tag--tertiary` and `m3-tag-dot`, and the tokens `--m3-disabled-container` and `--type-body-small-size`.
- **Fixed on the way:** with the stand-in fonts, Projects and Skills were 22px too wide on a 320px phone. The search row could not get narrower than the text field, and that width follows the font. The row can shrink now, and the responsive suite checks eight pages at 320px without web fonts.
- **Checks after the clean-up:** lint, typecheck, build and 143 of 143 unit tests pass, and so do all 15 parts of the responsive suite. With three browsers at once, the test that taps "Skip intro" sometimes misses its short window, so three parts were run again one at a time, as `npm run test:responsive` does. The tap worked in all 80 loads of a comparison with the site before this work, 40 each. `npm run test:loader`, on its own, passes too.
- **GitHub Actions:** the last run (10 December, commit `eab5fbd`) failed in one unit test that needed the ignored file `artifacts/project-shots-report.json`. The test now reads `content/project-capture-status.json`. That file and the sized project images are not in git yet, so the next commit must include them.
- **Kept on purpose:** `INTRO_SESSION_KEY` is unused, but it belongs to the loader. The unused color, type and shape tokens complete the Material scales. The sized project images are used by the picture component.

## Final checks of all pages (23 December 2026)

Run after the last page pass, on one build with everything in it.

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 143 of 143 pass |
| Responsive suite, all 15 parts | Pass. The parts for the Default palette and the navigation were run again after the last small edits |
| `npm run test:loader`, on its own | Pass. The loader was not changed |
| axe on eight pages and their dialogs, 174 runs | No problems. The 404 and offline pages had 24 runs of their own |
| Lighthouse Accessibility | 100 on all ten pages |
| Layout shift with HTML delivered in slow pieces, ten pages, 80 loads | 0 |
| CSS, whole site | 167 KB, before 286 KB |

- **Nothing was committed or published.**
- **Fonts:** on a first visit over a slow connection, a page can keep its stand-in fonts until the next full load. That is the price for text that never moves. See "Late web fonts".
- Also removed: the unused `blur-text.tsx` and three unused tokens. The two READMEs describe the new Contact and Resume pages.

## 404 and offline (23 December 2026)

Only the 404 page and `offline.html` were reworked. "Before" is the original.

**Hero moment:** one large cookie shape. It holds "404" on one page and a crossed-out signal on the other.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| 404, text | "Page not found", "A small detour." and two sentences | "Page not found" and one sentence: "The address may be wrong, or the page may have moved." |
| 404, actions | "Back to home" | Home, Projects and Try again, on one row from 360px. "Try again" loads the same address again, also without scripts |
| Offline page | Plain text and two links in the system font, with colors of its own | The same shape, title, sentence and buttons as the 404 page, with Try again first |
| Offline, colors and fonts | Always the default colors | The theme and palette chosen on the site. The two site fonts are in the file, cut down to the letters it uses |
| Offline, size | 1 KB | 17 KB, and it loads nothing else |

### Changes that reach other pages

- **`<EmptyState page>`** fills a page: larger shape, larger title. Without `page` it looks as before.
- The shape of every `<EmptyState>` now answers the pointer. It was meant to, but the rule for it was missing.
- The service worker's cache is now `v4`, so visitors who already have the old offline page get the new one.
- The Content Security Policy report allows the offline page's one script.
- Removed: `.placeholder-page` and `--type-placeholder-display`.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 143 of 143 pass. Three are new: they compare the offline page's colors, shapes and sizes with the ones in `styles/` |
| Responsive suite, all 15 parts | Pass |
| Behavior, 97 checks | Pass. 16 widths from 320 to 1920px, every action by mouse, touch and keyboard, an unknown project, no script, reduced motion. The connection was really cut in three palettes: colors equal the site's, visited pages still open, and Try again works once the connection is back |
| axe, 24 runs (part of the 97) | No problems |
| Lighthouse Accessibility | 100 on both |
| Layout shift | 0, also with HTML delivered in slow pieces, 16 loads. The first build shifted by up to 0.014 there; it is fixed |
| Largest Contentful Paint, 404 at 390px, 5 pairs | 264 ms, before 272 ms |
| Main-thread work, 404, 5 visits | 1076 ms, before 1063 ms: equal within the variation |

### Official and our choice

- **Official:** colors, type, buttons, corners when pressed, springs.
- **Our choice:** the shape and its size (200 to 288px), the wording, and the order of the actions.

### Worth knowing

- **`offline.html` holds copies,** because it may not load anything. If a default color or size changes, a unit test fails and says which one.
- **Its fonts only hold its own letters.** A new sentence there can need letters that are missing. They then show in the system font until the fonts are cut again. They were cut with fontTools from the two `@fontsource-variable` files: Manrope at weight 750, DM Sans from 400 to 600.

### Screenshots

`M3E_EVIDENCE/no-such-page` and `M3E_EVIDENCE/offline`, each with `before` and `after`, 18 each.

## Resume (23 December 2026)

Only `/resume` was reworked. "Before" is the site after the Home pass.

**Hero moment:** none, on purpose. It has the least expression of all pages: no containers, no shapes, one filled button.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Layout | One long column in a card, with cards inside it | No cards. Headings on the left, content on the right, thin lines between. Projects and certifications use two columns from 1200px |
| Length | 2,824px at 1440px wide, 4,412px on a phone | 2,157px and 3,998px, with the same content |
| Actions | Copy ATS Text, Print / Save PDF, a back link | Download PDF, Print and Copy text. The site navigation already leads back |
| Download | There was none | A real PDF, made in the browser from the content layer: 2 pages, text that can be selected, links that work. The code for it (2 KB) loads only when it is asked for |
| Copied text | Fewer project details than the page | Everything the page says, plus the addresses |
| Tags and number cards | Tags for tools, three cards for coding numbers | One line of text each |
| Certifications | Two "Credential IDs" were really the certificates' names | Only the real ID is shown, as on Achievements |
| Print | 3 pages, with grey tags and outlined boxes, always US Letter | 2 pages, black on white to the edge of the paper, from any theme, on the paper size that is chosen |

Page, print, PDF and copied text come from one place, `lib/resume.ts`, so they cannot disagree. A unit test compares them.

### Changes that reach other pages

- `isRealCredentialId` moved to `lib/achievements.ts`.
- `print` is a new icon.
- Removed: the `actionButton` style and its three selectors in the touch and pointer styles.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 143 of 143 pass. Three are new, for the content, the four versions and the PDF file |
| Responsive suite, all 15 parts | Pass |
| Behavior, 51 checks | Pass. 16 widths from 320 to 1920px, all actions by mouse, touch and keyboard, a failed copy and a failed download, printing from 4 widths and both themes, no script |
| Print and PDF, read back with a PDF reader | No color at all, white corners, no pictures, 2 pages each |
| axe, 12 runs over palettes, themes, 390 and 1440px | No problems |
| Lighthouse Accessibility | 100 |
| Layout shift | 0, also with HTML delivered in slow pieces, 8 loads. The first build shifted by up to 0.012 there; it is fixed |
| Largest Contentful Paint at 390px, 5 pairs | 276 ms, before 312 ms. Faster in 4 of 5 |
| Main-thread work, 5 visits | 923 ms, before 948 ms |

### Official and our choice

- **Official:** colors, type scale, buttons and 48px targets.
- **Our choice:** the layout, the point sizes on paper, and Helvetica in the PDF. Every PDF reader has that font, so the file needs none of its own.

### Worth knowing

- **No resume PDF was in the project,** so the download is made from the content. The "View Resume" link to `miniresumemeet.vercel.app` was not touched.
- The PDF writer knows the Latin letters and signs that the resume uses. A unit test fails if the content gets a sign it cannot write.

### Screenshots

`M3E_EVIDENCE/resume/before` and `after`, 18 each.

## Contact (23 December 2026)

Only `/contact` was reworked. "Before" is the site after the Home pass. **No message was sent:** every answer in the tests was made up inside the browser.

**Hero moment:** the form, in a large tonal container beside a short invitation.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Layout | A large headline, then four cards beside the form, all of similar weight | Invitation on the left, form on the right. On phones the form comes right after the invitation |
| Fields | Labels above boxes with a border on every side, and a count that was read aloud with every letter | `<TextField>`: 56px, floating label, supporting text, error text, and a character count that is read aloud only near the limit |
| Errors | After sending | An address is also checked when its field is left. Sending with errors moves to the first one |
| Topics | Five cards inside a card inside a card | Chips. A topic never replaces a subject that somebody typed. Links such as `?topic=` still work |
| Send button | A small spinner | A 96px button that becomes the loading indicator. On success the indicator travels to the result and turns into its shape |
| Success | A panel in place of the form | The same rule as before: only when the server answers that it worked. Every other answer keeps the draft and offers the email app |
| Links | A card for email, one for four profiles and one for the resume, whose label was almost invisible in seed palettes | Email with a copy button, GitHub and LinkedIn as one group. The resume is a text link |
| Availability | A large card with a clock, above the other cards | One quiet line with status and local time |

### Changes that reach other pages

- `<TextField>` and `<LoadingIndicator>` are new shared parts.
- `send`, `alert` and `refresh` are new icons.
- Removed because nothing uses them any more: `live-status-card.tsx` and its styles, `highlight-text.tsx`, and five contact type tokens.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 143 of 143 pass |
| Responsive suite, all 15 parts | Pass. The first run found that the copy button lay on top of the email link; they are now side by side. The suite has a new test for the form: an empty form is not sent, a failure keeps the draft, and success waits for the server |
| Behavior, 313 checks | Pass. 16 widths from 320 to 1920px, every error, topics, sending by mouse, touch and keyboard, 8 answers that are not a success, a timeout, reduced motion, copying the address |
| axe, 60 runs over palettes, themes, widths and five states of the form | No problems |
| Lighthouse Accessibility | 100 |
| Layout shift | 0, also with HTML delivered in slow pieces, 8 loads |
| Largest Contentful Paint at 390px, 9 pairs | 248 ms, before 344 ms. Faster in 9 of 9 |
| Largest Contentful Paint at 1440px, 5 pairs | 56 ms faster in the middle, faster in 4 of 5 |
| Long tasks, 13 visits | 271 ms [211–437], before 336 ms [270–623] |
| CSS, whole site | 169 KB, before 286 KB |

### Official and our choice

- **Official:** the text field's height, label and lines; the loading indicator's 48px container and 38px shape; the large button; chips; springs.
- **Our choice:** white fields on the tonal container, the indicator's timing, its 60px size inside the button, and the way it travels to the result.

### Worth knowing

- **LeetCode and CodeChef are no longer linked from Contact,** because the group is email, GitHub and LinkedIn. Achievements still has them.
- **Real delivery was not tried.** It needs the key on the server, and no message was to be sent.
- Error text is unreadable on `primary-container` and `secondary-container` in seed palettes (1.7 to 2.3). The form therefore uses `surface-container`.

### Screenshots

`M3E_EVIDENCE/contact/before` and `after`, 18 each.

## Achievements (23 December 2026)

Only `/achievements` was reworked. "Before" is the site after the Home pass.

**Hero moment:** the LeetCode panel. Its total, 787, is the largest number on the page and sits inside the ring.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Order | LeetCode came fourth, about two screens down | "Coding profiles and problem solving" is first, because the hero moment is in it. Addresses such as `#achievement-github` are the same |
| Section navigation | A page-only bar with its own indicator | `<SectionNav>` as one floating pill, with the shared indicator and scroll-spy. It scrolls sideways on phones |
| LeetCode panel | A small ring, clickable bar cards inside a card, a pill group, and lines such as "Interview Sweet Spot" | Three separated ring segments with round ends, three 16px round bars, and a connected button group for the difficulty. The marketing lines are gone |
| Totals | The ring, the bars and the cards each got their own number | All are added up from the one stats source, also when an old cached copy does not add up |
| Platform cards | Outlined cards with an arrow button inside | Each card is one link in its platform's fixed colors, with its own shape: cookie, diamond and clover. One number leads, one supports it |
| Experience, hackathons, certifications | Three card designs with dividers, category labels and date pills | One card. The date, title, description, tags and documents line up across a row |
| Documents | Pills, also for documents that cannot be opened | A chip with an icon when there is a link. Otherwise only an icon and the name |
| Certificate dialog | Repeated the card and called every certificate "Verified Credential" | Removed. The only real credential ID is a chip that copies it. Two "IDs" that were really names are not shown |
| GitHub | Boxes inside a box, four equal tiles, commits and contributions mixed up | The contributions lead, then three small tiles, the calendar, and two plain lists |
| Update labels | "Updated just now" and "Live" | "Updated Dec 23, 2026, 3:03 AM IST" and "Refreshes every 60 minutes". CodeChef says "Checked by hand on Nov 11, 2026" and "Not refreshed automatically". A copy from an earlier visit says "Cached copy from" |
| Text alternatives | The ring had a table. The calendar had none | The ring has one sentence with all four numbers. The calendar has a table with the contributions of each month |

### Changes that reach other pages

- **`--m3-selected-container` inside a platform scheme** now mixes the platform's own colors. It used the page's palette.
- `<EmptyState>` can be shown without buttons.
- Removed because nothing uses them any more: the last `--default-*` tokens and their two theme blocks, 15 type tokens, 4 motion tokens, `useCountUp`, `animateSlidingIndicator`, and the old selectors in `pointer.css`, `touch-effects.ts` and `globals.css`.

### New shared parts

`next-frame`, for what is always below the first screen of a phone, and `--type-hero-number`. They are in `M3E_RULES.md`. Deleted: `achievements-scroll-nav.tsx`, `certificate-modal.tsx`, `certifications-list.tsx`, `document-chips.tsx`.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 133 of 133 pass |
| Responsive suite, all 15 parts | Pass. The first run found three real faults, now fixed: at 320px the header shape made the page 29px too wide, the ring faded in too slowly to read, and one test looked for the fade in the wrong place. A contrast finding on the section links was a false alarm: it was measured while the selection was still moving |
| Behavior, 250 checks | Pass. 16 widths from 320 to 1920px: no overflow, no clipped text, 48px targets, the text fits the ring, the parts of the cards line up. Also every section link, scroll-spy both ways, the difficulty by mouse and keyboard, copying the ID, the calendar by mouse and touch, new numbers, a failed refresh, offline and online, forced colors, no script |
| axe, 12 runs over palettes, themes, 390 and 1440px | No problems |
| Lighthouse Accessibility | 100 |
| Layout shift | 0, also with HTML delivered in slow pieces, 8 loads. The section navigation used to jump: 0.029 at 1024px, 0.015 at 1440px |
| Largest Contentful Paint at 390px, 9 pairs | Equal: 4 ms faster in the middle, faster in 5 of 9. Two other rounds: 232 ms, before 260 ms; and 220 ms, before 260 ms |
| Largest Contentful Paint at 1440px, 7 pairs | 460 ms, before 508 ms |
| Long tasks | 9 visits: 322 ms [234–403], before 334 ms [204–379]. 5 more: 282 ms [209–324], before 358 ms [341–438] |
| CSS, whole site | 176 KB, before 286 KB |

### Official and our choice

- **Official:** the tonal containers, the connected button group, chips, lists, corners, springs and 48px targets.
- **Our choice:** the order of the sections, the ring's thickness and gaps, the number's size, the 48 and 28px corners of the hero panel, the shape of each platform, and the shadow under the floating navigation.

### Worth knowing

- **Moving LeetCode to the top is easy to undo:** it is one block in `achievements-page.tsx`.
- **The list of recent LeetCode submissions never appeared.** The page looked for `recentSubmissions`, but the data calls it `recent`. The content had to stay the same, so the list was left out. The data is still fetched.
- **The GitHub section was invisible without a script,** because it waited for data that was already there. It is now part of the page from the start.
- A phone lays out the platform cards one frame after the first paint, and the lower sections when they come near. Without that, the first paint was 92 ms later than before.

### Screenshots

`M3E_EVIDENCE/achievements/before` and `after`, 18 each.

## Skills (23 December 2026)

Only `/skills` was reworked. "Before" is the site after the Home pass.

**Hero moment:** the skill groups themselves, in tonal containers whose width follows how many skills they hold.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Skill groups | One full-width row for each group, whether it held 4 skills or 8 | Containers of different widths, each with its shape, name and count. No row leaves a gap, also after filtering |
| Controls | Search, "All Skills / Production Stacks / Theoretical Foundations" and category pills in one large box | The M3 search bar, a connected button group ("All", "Hands-on", "Learning and study") and filter chips for the category, all with one selected style. Phones use the shared filter sheet |
| Skills | Pills. The two kinds differed in color and in one label for the whole group | Chips with 8px corners. "Hands-on", "Currently learning" and "Study topics" each have a label and an icon on every item |
| Clicking a skill | Every skill looked clickable | A skill with projects is a button with a count, and it opens the list of those projects. The others are plain text with an icon |
| Learning roadmap | Cards with a progress bar and two status words each, such as "Exploring · Practice" | One path with three stages and no bars. The level comes from the skills data, so the two cannot disagree. Go is "Basic to intermediate" |
| Code showcase | "Real, production-grade architectural snippets", with its own tabs and a collapse button | "Illustrative sample" on every sample, because they are not from a repository. `<Tabs>` with the shared indicator, readable code and a copy button |
| Filtering | Items appeared and disappeared | Items travel to their new place, and a shape with one sentence shows when nothing matches |

Filters and search are kept in the address, so a filtered view can be shared.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 133 of 133 pass |
| Responsive suite, all 15 parts | Pass |
| Behavior, 70 checks together with About | Pass. 16 widths from 320 to 1920px, filters by mouse, touch and reduced motion, the dialog, the sheet, the address, the samples, no script |
| axe, 42 runs together with About | No problems. The first run found that a chip's name did not contain its visible text; it is fixed |
| Lighthouse Accessibility | 100 |
| Layout shift | 0, also with HTML delivered in slow pieces, 8 loads. The first build shifted by 0.0058 there; it is fixed |
| Largest Contentful Paint, 9 pairs | 248 ms, before 504 ms. Faster in 8 of 9 |
| Long tasks, 13 visits | 237 ms [160–491], before 221 ms [153–629]. The difference is within the noise |
| Total work | 1214 ms, before 1406 ms. Layout 163 ms in 7 passes, before 335 ms in 17 |
| Nodes | 1376, before 1512 |

### Official and our choice

- **Official:** the search bar, connected button group, filter chips, tabs, corners and springs.
- **Our choice:** the widths of the groups, 48px high chips, the 28px corners of the containers, the shapes and the stages of the path.

### Worth knowing

- **The section navigation on phones is gone.** The category chips do the same job.
- **Descriptions of skills without a project cannot be opened any more,** because those skills must not look clickable. The texts are still in `portfolio/lib/skill-projects.ts`.

### Screenshots

`M3E_EVIDENCE/skills/before` and `after`, 18 each.

## About (23 December 2026)

Only `/about` was reworked. "Before" is the site after the Home pass. No claims were added.

**Hero moment:** the bio, in a large tonal panel. Its first sentence is set in emphasized type, beside the page's clover.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Bio | A card with the four "How I Build" cards inside it | One panel with the bio only |
| Education | Three cards of the same size, each mostly empty | The degree is the large entry. The two schools are smaller, with their scores at the end of the line. "How I build" fills the rest of the column, so there is no gap beside the timeline |
| Experience | Small colored marks on a gradient line, and cards with a category pill, a date pill and dividers | One timeline. Every entry has a shape from the library with an icon, and the same card. The current entry has the largest, filled shape |
| Heading | "Experience and milestones" | Unchanged. It already covers the internship, the hackathon and the projects |
| Campus communities | Three cards with a category pill and a date pill | Three equal cards with a meaningful icon, name, period and description. Membership wording only |
| Learning and exploring | Outlined rows inside outlined cards, and one "Core Focus" chip | Two tonal panels with M3 lists. The status is said once, under the title |
| "How I build" and tools | Four cards inside the bio card | A compact list and one row of tags |

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build, unit tests, responsive suite | Pass, in the same runs as Skills |
| Behavior, axe | Pass, in the same runs as Skills |
| Lighthouse Accessibility | 100 |
| Layout shift | 0, also with HTML delivered in slow pieces, 8 loads. The first build shifted by 0.020 there; it is fixed |
| Largest Contentful Paint, 9 pairs | 292 ms, before 348 ms. Faster in 9 of 9 |
| Long tasks, 13 visits | 183 ms [147–523], before 190 ms [155–416] |
| Total work | 1030 ms, before 1120 ms |
| Nodes | 821, before 874 |

### Official and our choice

- **Official:** the tonal containers, lists, tags, corners and springs.
- **Our choice:** the large first sentence, the 48 and 28px corners of the hero panel, the shapes, and where "How I build" stands.

### New shared parts for About and Skills

`<Tabs>`, `--type-headline-medium-emphasized` and `--type-code`. `useItemMotion` now also moves items inside a group that moves itself. `code-craftsmanship-showcase.tsx`, `skills-interactive-view.tsx` and `skills-page.module.css` were deleted.

### Screenshots

`M3E_EVIDENCE/about/before` and `after`, 18 each.

## Project pages (23 December 2026)

Only `/projects/[slug]` was reworked, for all 16 public projects. "Before" is the site after the Home pass.

**Hero moment:** the main screenshot in a large tonal panel (48px corner, 28px on a phone), with the project's shape showing behind it and the project name in the emphasized display style. The nine projects without a screenshot show their shape and icon in the same panel.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Opening | A title, a word-by-word line and a row of buttons. Status, role and stack were separate cards further down | Status, actions, role and stack beside the hero. Role and stack are shown once, here |
| Actions | "Visit website", "Repository" | "Visit live site" and "View code", only with a real address. BD Buildcon and Bhumi Developers each get a button with their own name |
| Body | Outlined cards | Text of at most 68 characters a line. The problem, the challenges and the lists sit on tonal surfaces. Empty sections are not rendered |
| Features | A grid of equal cards | One M3 list. Every feature has its own icon |
| Gallery | Browser and phone mock-ups | Plain 12px frames. Desktop and mobile stand side by side at one height, stacked on a phone |
| Image viewer | Opened small and jumped to full size | Its size comes from the window, so nothing moves when a picture arrives. Arrows, swipe, Escape, and focus returns to the picture |
| Contents | A list on wide screens only, with its own highlight | `<SectionNav>`: a sticky column from 840px, a sticky scrolling row below it, with the shared sliding indicator |
| Previous and next | Two small links | Two large tonal cards with the project's name and shape |
| Card to page | The whole page grew out of the card | The card becomes the hero panel, and the panel becomes the card again on the way back, at the same scroll position |

**Not shown twice:** Hindsight and MeetOS have one screenshot. It is the hero, so they have no gallery.

**A section title follows its content.** MeetOS has challenges and no lessons, so that section is called "Challenges".

### Changes that reach other pages

- **Jumping to a section.** When something scrolled to a contents link and pressed it in the same moment, as a screen reader does, the page stopped short by the distance it had just scrolled. Fixed for every page in `motion-runtime.tsx`.
- **A project's fifth shape** is now the diamond. It was the blob, which looks torn at hero size. Some cards on Home and Projects changed shape; their pictures were retaken.
- **"Repository"** in the quick preview now also reads "View code".
- `m3-state` surfaces get the touch ripple, and list rows that are not links no longer do.

### New shared parts

`<SectionNav>`, `<ProjectPictures>` with `<ProjectPicture>`, and `--type-lead`. They are in `M3E_RULES.md`. `project-detail-gallery.tsx` and the unused `text-generate-effect.tsx` were deleted.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 126 of 126 pass, 4 of them new |
| Responsive suite, all 15 parts | Pass |
| Behavior, 114 checks | Pass. All 16 pages at 320, 390, 768 and 1440px and three pages at 12 more widths: no overflow, no clipped or wrapped labels, 48px targets, no empty section, headings in order. Also contents by mouse, touch and reduced motion, old addresses such as `#project-role`, the viewer with a slow picture, the transition both ways, keyboard, no script |
| axe, 60 runs over palettes, themes, 390 and 1440px | No problems. The first run found the "Previous project" label at 4.01:1; it is fixed |
| Lighthouse Accessibility | 100 on RepoGrade and Receipt Scanner |
| Layout shift | 0, also with HTML delivered in slow pieces, 32 loads. Before: 0.073 to 0.094 at 390 and 768px |
| Largest Contentful Paint, RepoGrade, 7 visits | 252 ms [236–264], before 300 ms [196–460] |
| Largest Contentful Paint, Receipt Scanner, 12 pairs | 220 ms [172–244], before 232 ms [188–272] |
| Long tasks, RepoGrade, 7 visits | 261 ms [152–328], before 320 ms [151–487] |
| CSS, whole site | 265 KB, before 286 KB |
| Transition | Longest gap between frames 37 ms |
| Loader test | Passed twice, run in turns with the original and nothing else running. Dropped frames at 4× slower CPU: loader 12.79% and 13.79%, cards 1.75% and 1.75%. The original passed once and failed once: loader 13.64% and 12.79%, cards 3.45% and 5.08% (limit 5%) |

### Official and our choice

- **Official:** the tonal containers, the list, button and tag parts, 12px picture corners, the springs, 48px targets.
- **Our choice:** the hero panel's 48 and 28px corners, the shape behind the screenshot, the 68-character line, the opening's 8:4 columns, the 76% scrim behind the viewer, and the contents row that stays on screen.

### Worth knowing

- **Seven concept pages hold only a name** (one also has a tagline and one a stack). They show the hero, "This is a concept, not a finished product." and the two neighbours. More needs content, not design.
- **Role is missing** on RepoGrade, PlayHub, Mann Beauty Studio and WanderStay, so it is not shown there.

### Screenshots

`M3E_EVIDENCE/project-pages/before` and `after`: RepoGrade, BD Buildcon, LearnFlex and Receipt Scanner in all 18 combinations, and the other twelve pages at 390 and 1440px.

## Projects (23 December 2026)

Only `/projects` was reworked. "Before" is the site after the Home pass. Three things outside the page changed too; they are listed under "Changes that reach other pages".

**Hero moment:** the first featured card, RepoGrade. It takes the full width with a 28px corner, a large screenshot, the only emphasized card title and the only filled button in the list.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Header | An overline, a title and a line that appeared word by word | An emphasized title, one still line and a scalloped shape |
| Search and filters | A text field, quick chips and native selects | M3 search bar, one category menu and status chips. Below 600px one filter button with a count opens the shared filter sheet, and applied filters show as chips that can be removed |
| Featured | Seven cards of one size, each with up to four links | One hero card, then three rows of two. Status, title, summary, four stack chips and the button sit at the same height across a row |
| More Projects | Same card as Featured | A medium card with the picture beside the text, next to its heading |
| Explorations & Ideas | 13 full cards | Two compact lists, Prototypes and Concepts, each marked "not a finished product" |
| Status | A colored label | An outlined tag with an icon and a word: check, clock, flask, lightbulb |
| Filtering | Cards were removed and added again | Every card stays in the page and travels to its new place on the spatial spring. Leaving cards fade out |
| No results | A line of text and a button | A large shape, one sentence and "Clear filters" |
| Quick preview | A one-off expanding card | The shared dialog, a sheet below 600px |

The page is 4375px tall at 1440px, before 6689px.

**Moved, not removed:** live site, repository and status detail are no longer on the cards. They are in the quick preview and on the project's page. The line "Built, building, and imagining." and the "Projects" overline are not shown any more; both are still in `portfolio/content/projects.ts`.

### Changes that reach other pages

- **Going back.** In the original, "back" froze every page for about 1.5 seconds and lost the reader's place. Next.js draws the new page inside its own history handler, before the page transition could start, so the transition waited for a change that had already happened. A one-line script in the head now announces it first. The longest gap is 26 to 49 ms, and the scroll position is right in the first frame. This was measured on About, Projects and Home, with a mouse, with touch and with reduced motion.
- **Shapes.** `scalloped` has 16 pointed lobes and breaks the "no sharp tips" rule at any large size. Projects, Home's cards and the default press shape use `cookie` instead.
- **Home's cards** take their shape, icon and status from the same place as Projects. Its 32 behavior checks pass again and its pictures were retaken.

### New shared parts

`<PageHeader>`, `<SearchField>`, `<EmptyState>`, `<ProjectStatus>`, `useItemMotion`, `m3-badge` and `m3-tag--inset`. `<MaterialSelect>` is now an M3 menu without a native select. They are in the table in `M3E_RULES.md`. `expandable-card.tsx` and the old select's styles were deleted, and 28 color tokens that only the old page used are gone.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 122 of 122 pass, 5 of them new, in `portfolio/tests/projects-page.test.tsx` |
| Responsive suite, all 15 parts | Pass, on the final build |
| Projects behavior, 53 checks at 16 widths from 320 to 1920px | Pass: slots aligned in every row, 48px targets, no clipped or wrapped text, menu and dialog by keyboard, focus rings, address and back, travel and interruption, no picture loaded twice, reduced motion, no script |
| axe, 30 runs over palettes, themes, 390 and 1440px | No problems |
| Lighthouse Accessibility | 100 |
| Layout shift | 0, also with HTML delivered in slow pieces at 7 widths. Before: up to 0.036 |
| Largest Contentful Paint, 32 pairs, 4× slower CPU | Median 256 ms, before 260 ms. The median difference within a pair is 4 ms, the new page being faster in 13 of 32 |
| Long tasks, 9 visits each | 223 ms [150–407], before 264 ms [211–364]. Measured before the last containment change |
| Main-thread work, 4 visits each | 1134 ms, before 1346 ms. Measured before the last containment change |
| Page size | 1119 elements, before 1498. HTML 149 KB, before 169 KB. CSS 270 KB, before 286 KB, whole site |
| Pictures | 177 KB of the 400 KB budget |
| Loader test | Not run on this build alone. See "Project pages": it passed twice on the build that also holds this page |

### Official and our choice

- **Official:** the search bar's 56px height and full corners, the menu's color, elevation and 48px rows, 12px card corners, button and chip states, springs.
- **Our choice:** the hero card's 28px corner, the menu's 16px corner and its place in the chip row, travel limited to one screen height, the estimates for skipped cards, and the shape each project gets from its order.

### Worth knowing

- **"In progress" has no projects.** The chip appears only when an address asks for it, and the page then shows the empty state.
- **Eleven categories for 21 projects.** Most categories hold one project. Grouping them is a content decision.
- **Five prototypes have no page.** They are marked "Unverified · Needs review" in the content, so their rows open the preview.

### Screenshots

`M3E_EVIDENCE/projects/before` and `M3E_EVIDENCE/projects/after`: 18 images each, the whole page at 390, 768 and 1440px, light and dark, Default, Lagoon and Berry.

## Home (23 December 2026)

Only `/` was reworked. "Before" is the site after the shell pass.

**Hero moment:** the "Make it thoughtful" shape. It is the largest thing on the page and the only large area in `primary`. It morphs on hover, focus and press, and a click or the Space key switches it between two shapes.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Hero shape | A 32-line flower on a tinted panel, with an orbit, two stars, two captions, a code badge and an asterisk | One shape, up to 580px, with the words inside. Nothing around it |
| Hero text | Name, headline, paragraph that appeared word by word, and labels that looked like chips, one of them selected | Name at an emphasized weight, one headline, one still paragraph, and four quiet labels: filled, square, no outline |
| Actions | Four buttons of nearly equal weight | One large button (96px), two outlined medium buttons (56px) and two icon links. They press into a squarer shape |
| Availability | The full status card from Contact, with a schedule line | One status, one time, one supporting line, all from `profile.availability` |
| Key numbers | Separate cards | One connected group of three. Each number sits on its own shape |
| Projects | Eight cards of the same size with an icon panel above each picture | One wide card, then rows of two, three and two. The project shape is a 40px badge |
| Skills | A list with dividers and an asterisk | A quiet tonal section with two columns and one button |
| Statement | A card with outlined text | Words only, no surface. A pointer still reveals the second layer |
| Contact | Three actions | A strong tonal section with one action, "Say hello" |

The rhythm is now: split, band of two, wide, pairs, trio, pairs, split, words, split.

### How it adapts

- **Expanded:** words on the left, shape on the right.
- **Medium, from 720px:** shape beside the buttons. Below 720px the large button does not fit there, so the hero stacks (our choice).
- **Compact:** the shape follows the screen height, 200 to 320px, so the large button stays above the bottom bar on the phones tested.
- **Project rows** come from the number of projects (`portfolio/lib/project-grid.ts`). No card is left alone in a row on expanded, for any number from 1 to 20.

### Numbers come from data

`portfolio/lib/home-stats.ts` builds the three tiles from the LeetCode data, the featured projects and the education entry. A tile without data is left out.

### Changes to the shared kit

- Official button sizes `button--small`, `--medium` and `--large`, `button-text`, a 56px icon button and `<IconLink>`.
- `m3-tag--quiet` and `m3-tag--outline`.
- A selected filter chip now uses the quiet selected color. In Default, `secondary-container` is 1.03:1 against the page, so the selection could not be seen.
- `cookie`, a soft eight-lobed shape, joined the shape library. `--shape-curve-cookie` and `--shape-curve-clover` draw the exact curve before the script starts.
- `data-whole`, for a part that must not be painted until all its HTML has arrived. See "Slow connections" below.
- 135 color declarations that only the old Home used were removed from `portfolio/styles/themes.css`.

### Slow connections

A new test delivers the HTML in up to 50 slow pieces and records every shift, at six widths. It found jumps that a fast local server hides:

| Where | Before | Now |
| --- | ---: | ---: |
| Home | Up to 0.0126 | 0 |
| Navigation, every page | Up to 0.0003 | 0 |
| Header, every page | Up to 0.0001 | 0 |

The hero waits for 1.4 KB of compressed HTML, about one network packet, before it is painted. The shape and the page shell are not deferred.

Other pages have such jumps too, up to 0.094 on the project pages. They are fixed in each page's pass.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 117 of 117 pass, 6 of them new, in `portfolio/tests/home.test.tsx` |
| Responsive suite, all 15 parts | Pass. After it, only the button rows, the tile rows, the header height and the slow-connection fix changed. The checks below ran on the final build unless they say otherwise |
| Home behavior, 32 checks at 15 widths from 320 to 1920px | Pass: focus order and rings, keyboard, filters, 3D pass, card links and transition, touch targets, press shapes, no wrapped buttons, no clipped text |
| axe, 3 palettes, light and dark, 390 and 1440px | 12 runs, no problems. The two known contrast problems on Home are fixed. Ran just before the last layout fixes |
| Lighthouse Accessibility | 100. Ran just before the last layout fixes |
| Layout shift | 0 with late fonts at 6 widths, during the intro, and with slow HTML |
| Largest Contentful Paint, 9 visits each, 4× slower CPU | 352 ms [328–832], before 408 ms [340–684]. The ranges overlap |
| Long tasks, same visits | 471 ms [303–1571], before 393 ms [143–1381]. The ranges overlap |
| Main-thread work, 7 visits each | 1324 ms [1322–1610], before 1619 ms [1588–1725] |
| Page size | 1132 elements, before 1429. CSS 286 KB, before 302 KB. JavaScript 2127 KB, before 2130 KB, uncompressed, whole site |
| Pictures | 148 KB of the 300 KB budget |
| Loader test | Passed twice on the new build. Dropped frames at 4× slower CPU: loader 12.6%, before 14.0%; card motion 1.7% on both. The build from before the pass is close to the card limit of 5%: in five runs it passed twice and failed three times, at 5.08% to 5.17% |

### Official and our choice

- **Official:** button sizes, sides, icons and pressed corners; the 56px icon button; corners; springs; state layers; the wide, medium and compact breakpoints.
- **Our choice:** the shape's outline and size, the 720px switch, one large button per page, the order of card rows, the tones of the three number shapes, and the quiet selected chip.

### Worth knowing

- **Two projects have no picture.** API Traffic Optimizer and LearnFlex are shown as text cards. `portfolio/content/project-capture-status.json` says their pages were behind a login, so an approved screenshot is needed. No picture was made up.
- **Eight filters with one project each.** Every featured project has its own category, so a filter always shows one card. They still work, but group categories would be more useful. That is a content decision.
- **The hero paragraph is unchanged.** At 4 lines it is longer than "one short paragraph" suggests. Shortening it is a copy decision.
- **Two captions are no longer shown:** "Curiosity, in progress" and "Learning by building". They are still in `portfolio/content/profile.ts`.

### Screenshots

`M3E_EVIDENCE/home/before` and `M3E_EVIDENCE/home/after`: 18 images each, the whole page at 390, 768 and 1440px, light and dark, Default, Lagoon and Berry. The clock is fixed at 11:30 so the pictures can be compared.

## Shared shell (22 December 2026)

Only the shell changed: header, navigation, theme control, search, color picker, More sheet, shortcuts dialog, toasts and footer. "Before" and "original" mean the site before the preparation step below, unless a line says otherwise.

**Hero moment:** the navigation indicator. It is the only shell part in `primary`.

### What changed

| Part | Before | Now |
| --- | --- | --- |
| Header height | 314px at 840px wide, 190px at 1024px, 110px at 1440px, because it wrapped | 80px from 840px up, on one line |
| Header controls | Outlined, different heights and gaps | 48px high on one baseline, tonal, no outlines |
| Navigation | Two components. The header had text only. The bar and rail had icons, and some other names | One component and one list of destinations, as a bar, rail or header row |
| Indicator | A fixed shape that slid from item to item, built twice | One indicator that slides and morphs. The front edge leads and the back edge follows, so it stretches on the way |
| Theme control | One outlined pill, with the selected option in `primary` like the navigation | Connected group. The selected option turns round, in a quiet color |
| Search, picker, More, shortcuts, toast | Different corners and entrances, and they vanished at once on closing | One scale, and the same opening and closing motion |
| Footer | A line across the page, one row of links and a colored asterisk | Tonal surface, two groups of links, no line or asterisk |

Page content did not change, but every page starts higher from 840px up because the header is shorter. From 600 to 839px, pages are 16px narrower, because the rail went from 80px to the official 96px. "Achievements" did not fit in 80px.

**Two labels changed**, so each destination has one name everywhere: "Trophies" is now "Achievements" in the bottom bar, and "Skills & Craft" is now "Skills" in the More sheet.

### Overlay scale

| Part | Surface | Corner | Level |
| --- | --- | --- | ---: |
| Search, shortcuts | `surface-container-high` | 28px, full screen on compact | 3 |
| More sheet | `surface-container-low` | 28px at the top | 1 |
| Color picker | `surface-container` | 16px (our choice) | 2 |
| Toast | `inverse-surface` | 16px (our choice) | 3 |

All of them open on `spatial-default` with `effects-default`, and close on `spatial-fast` with `effects-fast`. Every one can be reversed partway.

### Sticky elements and headings

Checked at 390×844, 599×360, 640×480, 768×1024, 840×700, 1024×768, 1440×900 and 1440×600. Every in-page link and every section address was opened on Skills, Achievements, Projects and RepoGrade, with normal motion. Keyboard focus was moved through 1879 links, buttons and fields on 8 pages.

**Result: nothing covers a heading or a focused control.** Before this, all 8 Skills section addresses failed at 1440px. Three causes, all fixed:

- The Skills filter bar sticks to the top, but its sections did not leave room for it.
- Sections that are skipped until needed only have estimated heights, so a jump missed by up to 664px. A page opened at a section now lays out all of them.
- The section navigation scrolled again after the browser had already started, and Chrome added the two moves together. It now corrects its landing. On desktop it is hidden and no longer scrolls at all.

### Checks

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 111 of 111 pass, 5 of them new, in `portfolio/tests/shell.test.tsx` |
| Responsive suite | Everything passes except the intro check at 320px that was already known. It passed 39 of 40 on this build and 39 of 40 on the original |
| axe, 180 runs on 8 pages and their dialogs, 3 palettes, light and dark | Nothing in the shell. The three page contrast problems listed further down are still there |
| Lighthouse Accessibility | 100 on all 8 pages |
| Dialogs and sheets | 6 tested, each closed by Escape, button and backdrop, with focus returned. Search closes by Escape and returns focus when opened from the More sheet |
| Largest Contentful Paint, 8 pages, 5 visits each, 4× slower CPU | The ranges overlap on every page |
| Long tasks, same visits | The ranges overlap, but the middle value was higher on 7 of 8 pages. Total main-thread work was then measured on two of them and was not higher: Skills 3379 ms against 3508, RepoGrade 1236 ms against 1607 |
| CSS and JavaScript, uncompressed | 302 KB and 2130 KB. The original has 323 KB and 2133 KB |
| Loader test | **Fails, as the original does.** With little free memory, run in turns: the original failed two of four limits, this build one. See the table below |

Loader test, median dropped frames with the range in brackets. Each build ran twice, but one run per build stopped with a browser error because the computer was low on memory:

| Case | Limit | Original | Now |
| --- | ---: | ---: | ---: |
| Loader, normal CPU | 10% | 16.28% [12.94–21.43] | 4.55% [2.30–18.07] |
| Card, normal CPU | 2% | 0.00% [0.00–5.00] | 0.00% [0.00–3.64] |
| Loader, 4× slower CPU | 35% | 14.94% [5.43–63.25] | 13.79% [10.08–21.51] |
| Card, 4× slower CPU | 5% | 21.88% [16.39–28.13] | 19.35% [3.45–25.40] |

The ranges overlap, so this shows no slowdown and no proven gain.

The responsive suite ran in full once. After the last small edits, only the parts they touch ran again. The sticky checks ran before those edits, which change nothing vertical.

### Our choice, not official

- Indicator color: `primary` with `on-primary`. The official role is `secondary-container`, which is 1.06:1 against the bar in Default light, so it could not be seen.
- Quiet selected surface for the theme control, swatches and search results: a 16% `primary` tint. In the seed palettes every container role stands out about 5:1, as loud as the indicator.
- The stretch, corner morph and 3px squash of the indicator. The springs are the official 0.8 / 380 and 0.8 / 200.
- Navigation inside the header on expanded. M3 has no such component. Icons sit above labels from 840px, and beside them from 1200px.
- The points where the header drops the name (below 920px) and shows the search shortcut (from 1320px).

### Screenshots

`M3E_EVIDENCE/shell/before` and `M3E_EVIDENCE/shell/after` hold 126 images each, with matching names: Home, Projects and Contact in full, plus search, shortcuts, toast, More sheet and color picker. 390, 768 and 1440px, light and dark, Default, Lagoon and Berry. The More sheet is at 390 and 768px, and the picker at 1440px. "Before" is the original. In the full-page pictures, sections below the first screens can be blank, because the browser skips them until someone scrolls there.

### Left for the page passes

- **Contact, live status card.** Its schedule line is replaced once the page starts, and can wrap to a second line. That moves the card by 21px, a shift of 0.0014 at 840px. The original does the same, but there the card was below the window. No other page or width shifted. **Fixed in its pass:** the card is gone.
- **Achievements.** Right after a server start without the GitHub data, the first visit holds two contribution calendars for about 0.1 seconds. The original does the same. It makes the contrast part of the responsive suite fail unless the page was opened once before. **Fixed in its pass:** there is only one calendar in the page now.

## Late web fonts (22 December 2026)

**Fixed.** Text that is already visible no longer changes font, so late fonts move nothing.

| Test | Original | Now |
| --- | --- | --- |
| Fonts 1.2 seconds late, 9 pages at 6 widths | 54 of 54 shift, up to 0.2133 (Home, 1440px) | 53 of 54 are exactly 0. The other is the Contact card above, not a font |
| Fonts arrive on time | Shifts now and then | 0, with the real fonts |
| Fonts arrive during the intro | Not measured | 0, and the real fonts show when the intro ends |

How it works:

- The fonts use `font-display: optional`. A font that misses the first moment is not swapped in on that page.
- Stand-ins in `portfolio/styles/font-fallbacks.css` match the width of each weight, so the page looks close to normal without them.
- `portfolio/lib/late-fonts.ts` keeps a late font ready. It switches while the intro still covers the page, or when the next page opens.

**The trade-off:** on a slow first visit to a page without the intro, that page keeps the stand-in font until the visitor opens another page. That is rare: on 36 first visits without a cache, with no limit, at fast 4G and at slow 4G speed, the real font showed every time.

Not tested: the Android stand-ins. Their sizes were calculated, not measured on a device.

## Preparation: shared kit (22 December 2026)

No page was restyled. The shared parts now follow Material 3 Expressive (M3E), and duplicates are merged into one kit. The rules for every later prompt are in `M3E_RULES.md`.

## Results

"Before" is the working tree just before this work, including changes that were not committed yet.

| Check | Result |
| --- | --- |
| Lint, typecheck, build | Pass |
| Unit tests | 106 of 106 pass, 4 of them new, in `portfolio/tests/m3e-kit.test.tsx` |
| Responsive suite | Everything passes except one intro check that fails now and then, on the old build too. See below |
| Responsive suite, `--audit` | Pass |
| Page layout | On 10 pages at 390, 768 and 1440px (Default, light), no visible page element moved or changed style because of this work |
| Dialogs and sheets | All 7 tested close by Escape, button and backdrop, and return focus |
| Lighthouse Accessibility | 100 on all 8 pages tested (Default, light, mobile) |
| axe, 8 pages and their dialogs, 3 palettes, light and dark | No problems in the kit. Three contrast problems on pages, all older than this work |
| Loader test | **Fails, as it did before** |
| Layout shift (CLS 0) | **Not always met, on either build.** Fixed since: see "Late web fonts" above |

### Speed

Lighthouse mobile, median of 5 runs, with the range in brackets:

| Page | LCP before | LCP after | Blocking time before | Blocking time after |
| --- | ---: | ---: | ---: | ---: |
| Home | 1278 ms [1096–1985] | 1183 ms [1150–1538] | 3550 ms [2807–4917] | 1499 ms [1250–7213] |
| RepoGrade | 1252 ms [1219–1300] | 1244 ms [1215–1313] | 2424 ms [43–3286] | 2370 ms [221–3722] |
| Contact | 1632 ms [1249–1941] | 1678 ms [1216–2104] | 1682 ms [1170–3147] | 1510 ms [350–3374] |

The ranges overlap everywhere, so this shows no slowdown and no real speed-up. All 8 pages were also measured with a 4× CPU slowdown. That gave the same answer, with a wide spread. CSS files went from 323 KB to 301 KB, and JavaScript from 2133 KB to 2128 KB, uncompressed.

### What still fails or varies

- **Loader test.** Dropped frames are over the limit in two of four cases. Both were over it before this work, and the first also fails on the last commit.

  | Case | Limit | Before, two runs | After |
  | --- | ---: | ---: | ---: |
  | Loader, normal CPU | 10% | 12.94%, 13.95% | 11.76% |
  | Card, 4× slower CPU | 5% | 13.11%, 12.07% | 11.29% |

- **Intro check in the responsive suite.** On a busy computer the intro can close by itself before the test presses "Skip intro". 4 of 40 cases failed that way with three test processes running. With only the two builds under test, the new build passed 40 of 40 and the old build 39 of 40.
- **Layout shift from late web fonts.** When the fonts arrive after the first paint, text rewraps and content moves:

  | Where | Shift | What moves |
  | --- | ---: | --- |
  | Home, 1440px | 0.028 | The hero title loses a line |
  | Home and Skills, 1440px | 0.016 | The top navigation gets wider. Seen on both builds. The cause turned out to be the header being painted before its last part arrived. Fixed in the shell pass |
  | RepoGrade, phone | 0.008 | A paragraph loses a line |

  With fonts delayed on purpose, both builds shift by the same amount every time: Home on 5 of 5 visits, RepoGrade on 4 of 4. Without a delay it is occasional. On desktop Home and Skills, 4 of 16 visits shifted on the old build and 3 of 16 on the new. On RepoGrade it was 0 of 20 and 1 of 20.

### Not checked

- The extra `--landscape` run was stopped partway, with no failures up to then. The landscape sweep in the normal suite did finish and passes.
- No real phone, no Safari or Firefox, and no screen reader.
- The command palette fix came after the full responsive suite, the `--audit` run and the layout comparison. Those were not repeated in full, only the parts that open the palette. Everything else ran again on the final build.

### Screenshots

`M3E_EVIDENCE/before` and `M3E_EVIDENCE/after` hold 318 images each, with matching names: 10 pages and 9 dialogs or sheets, at 390, 768 and 1440px, light and dark, in Default, Lagoon and Berry. The filter and More sheets are captured at 390px only.

## Decisions to make first

1. **Default palette tones.** Done in Phase 54. The containers have visible steps, and tags and close buttons no longer need an outline.
2. **Button height.** Decided in the Home pass: the official 40, 56 and 96px sizes are in the kit. A button without a size is still 52px, until its page gets its own pass.
3. **Late web fonts.** Done. See "Late web fonts" above.

## Sources

Read on 22 December 2026 at m3.material.io (site build 2026-12-17):

- Styles: shape corner scale, shape morph, motion overview and specs, type scale, color roles.
- Layout: breakpoints.
- Components: buttons, icon buttons, button groups, chips, cards, lists, text fields, tabs, navigation bar, navigation rail, dialogs, bottom sheets, snackbar, tooltips, progress indicators, loading indicator.

| What | Source | Status |
| --- | --- | --- |
| Corner scale, springs, state-layer opacities | Site token files, checked live | Official |
| Web motion curves and durations | Motion specs page | Official |
| Component sizes and colors | Site token files saved in `knowledge-base/` in October 2026 | Official, but not checked again live, because the token tables do not render as text |
| Scrim 32% | m3.material.io tokens and Compose Material 3 | Official |
| Elevation shadows | Material Web source. The first shadow (30%) was read there; the second (15%) was not visible in the part read | 30% official, 15% **our choice** |
| Menus and switch | Token files only. Their pages were not opened | Official values |
| Button sizes (40, 56 and 96px) and the 56px icon button, with their corners when pressed | Compose Material 3 token files `ButtonSmallTokens`, `ButtonMediumTokens`, `ButtonLargeTokens` and `IconButtonMediumTokens`, read on 23 December 2026 | Official |
| Text field and filter chip of 2026: corners, colors and states | m3.material.io (components/text-fields and components/chips, specs and guidelines) and Compose Material 3 (`TextFieldDefaults.kt`, `ChipsTokens.kt`), read on 24 December 2026 | Official. Compose still draws the field with 12px corners, the page says 16px |
| Side sheets and search | Not read | Read them before using either |

**Our choice, never official:** 48px icon button container, 48px chip height, 52px buttons, primary focus ring, 56px of backdrop above sheets, 76% lightbox scrim, 640px and 780px dialog widths, toast corner 16px, all of this site's type sizes and weights, and the `frequency` numbers in `portfolio/lib/shapes/spring-driver.ts`.

## Audit

Counted before the change, across `portfolio/app`, `styles` and `components`.

### Duplicates

| Part | Found | Now |
| --- | --- | --- |
| Close and clear buttons | 11 versions: declared at 38 to 48px, three drawn as "×" and one as "✕", three with their own SVG, one turning 90° on hover | One `IconButton` |
| Dialog behavior | The same open, Escape, outside-click and focus code in 5 places | One `Modal` |
| Dialog looks | Corners 28, 30 and 36px (26px on small screens); three surface roles; scrims at 45, 50, 52, 65 and 76%; five shadows; five entrance animations | One look, plus the lightbox scrim |
| Sheet drag handle | 2 copies | One `SheetDragHandle` |
| Switch | 2 copies of the same CSS | One `Switch` |
| Filter chips | 4 versions, two selected colors | One `FilterChip` |
| Static tags and badges | 12 versions | One `m3-tag` |
| Button copies | Credential links, lightbox previous and next, skills reset | `.button`, with a new `button-tonal` |
| Tabs and segmented groups | Already share one spring indicator | Kept |
| Progress and loading | A spinner on Contact, a GitHub skeleton and the intro loader | Kept. Contact got `<LoadingIndicator>` in its pass |
| Toast, select, filter sheet, scroll fade | One of each | Kept, moved to shared tokens |

### Bugs found and fixed

- **The More sheet ignored the drag.** Its handle set `--sheet-drag`, but the sheet never read it. It now follows the finger, springs back, or closes.
- **Effects springs overshot.** Their damping ratio was 0.84 and 0.87. Both are now 1, so color and opacity never bounce. The spatial ratio went from 0.72 to the official 0.8.
- **The select menu had no animation.** It used a duration token that was never defined.
- **Two badges used the wrong text color:** `primary` on `primary-container`, and `tertiary` on `tertiary-container`. They now use the matching on-colors.
- **The More sheet covered the whole phone screen,** so there was no backdrop to tap. Sheets now leave 56px.

- **The command palette's list was not valid for screen readers.** It held headings where only options are allowed, and its scrolling area was not part of the list. The list now scrolls itself and the headings are marked as decoration. It looks the same.

### Accessibility problems found on pages, not fixed

All of these were there before this work. They are page colors, so they belong to the page passes. Fix them first in each one. All of them appear in the seed palettes only.

| Page | Text | Contrast (4.5 needed) | Cause |
| --- | --- | --- | --- |
| Contact, **fixed in its pass** | "Resume" card label | 1.1 light, 1.24 dark: almost invisible | `.cardLabel` uses `on-primary-container`, but the card is `surface-container-low` |
| Home, **fixed in its pass** | Live link on project cards | 4.09 Lagoon light, 4.18 Berry light | `.project-action-live` mixed `tertiary-container` with transparency |
| Home, **fixed in its pass** | LinkedIn button in the contact panel | 2.31 Lagoon dark, 2.29 Berry dark | `.button-secondary` uses `primary`, but the panel is `primary-container` |

### Hardcoded values

| Kind | Before | After |
| --- | ---: | ---: |
| Raw hex and rgba colors | 55 | 49 |
| Literal corner radii | 266 | 228 |
| Raw easing curves | 60 | 46 |
| Raw durations | 29 | 21 |
| `transition: all` | 18 | 10 |
| Pixel font sizes | 89 | 81 |
| Font weight declarations | 166 | 140 |
| Box shadows | 76 | 71 |
| Backdrop blurs | 11 | 7 |
| Borders | 224 | 184 |

The rest are in page styles and go with each page's pass. 18 of the raw colors are the resume's print styles and should stay.

### Off-spec parts that stay for now

- Buttons without a size: 52px high.

## What changed

**New shared parts:** `styles/kit.css`, and in `components/ui/`: `icon-button.tsx`, `filter-chip.tsx`, `switch.tsx`, `modal.tsx`, `sheet-drag-handle.tsx`.

**Reused, not rebuilt:** the shape library, the spring engine, the touch ripple, `ScrollFade` and `FilterSheet`. The ripple now targets two kit classes instead of 13 old selectors.

**Visible changes, all in dialogs, sheets and menus:**

- Dialogs share one surface, corner, shadow and 32% scrim. The project preview no longer blurs the page behind it.
- Close buttons look the same everywhere, with a 24px icon.
- Filter sheet chips have 8px corners and turn round when selected.
- Credential and lightbox buttons use the site's normal button.
- Entrances are transitions, so they can be interrupted. Opacity no longer follows a bouncing curve.

**Small state changes on pages:** chips show an 8% state layer on hover instead of each page's own color change. The search clear buttons and the Skills "Clear Search" button use the shared look.

**Kept separate on purpose:**

- Command palette: it follows the on-screen keyboard's viewport.
- Image lightbox: it handles swipes and needs a darker backdrop.
- Project preview: it grows out of its card.

All three use the shared icon button and tokens.

**Removed:** the replaced styles, plus old class names that no source file mentions, such as `honors-*`, `hero-status-*`, `placeholder-panel` and `activity-chart`.

## Migration table

All pages are done. No page overrides are left.

## Left for the page passes

All page passes are done, and so are the two parts that were left:

- **A tooltip component.** Done in Phase 54.
- **The color picker's reset.** Done in Phase 54.
