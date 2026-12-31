import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { FilterChip } from "../components/ui/filter-chip";
import { IconButton } from "../components/ui/icon-button";
import { Switch } from "../components/ui/switch";
import { SPRING_PRESETS } from "../lib/shapes/spring-driver";

const kit = ["styles/kit.css", "styles/text-field.css", "styles/menu.css", "styles/loading-indicator.css", "styles/stage.css", "styles/tiles.css", "styles/shell.css", "styles/poster.css", "styles/home.css", "styles/widgets.css", "styles/project-card.css", "styles/carousel.css", "components/projects/project-catalog.module.css", "components/projects/project-preview.module.css", "components/projects/project-detail.module.css", "components/projects/project-stage.module.css", "components/projects/project-gallery.module.css", "components/projects/project-pictures.module.css", "components/projects/project-toolbar.module.css", "components/ui/section-nav.module.css", "components/about/about-page.module.css", "components/skills/skills-explorer.module.css", "components/skills/skill-dialog.module.css", "components/ui/form-dialog.module.css", "components/page-end.module.css", "components/achievements/achievement-tiles.module.css", "components/achievements/github-year.module.css", "components/achievements/certificates.module.css", "components/skills/learning-roadmap.module.css", "components/skills/code-samples.module.css", "components/achievements/achievements-page.module.css", "components/achievements/coding-profiles.module.css", "components/achievements/github.module.css", "components/shell/destination-nav.module.css", "components/shell/photo-colors.module.css", "components/shell/more-bottom-sheet.module.css", "components/color-window.module.css", "components/projects/project-story.module.css", "components/command-palette.module.css"]
  .map((file) => readFileSync(file, "utf8")).join("\n").replace(/\/\*[\s\S]*?\*\//g, "");

test("springs match the M3 Expressive damping ratios, and effects never overshoot", () => {
  const ratio = ({ stiffness, damping, mass }: { stiffness: number; damping: number; mass: number }) => damping / (2 * Math.sqrt(stiffness * mass));
  assert.equal(ratio(SPRING_PRESETS.spatial).toFixed(2), "0.80");
  assert.equal(ratio(SPRING_PRESETS.effects).toFixed(2), "1.00");
  assert.equal(ratio(SPRING_PRESETS.micro).toFixed(2), "1.00");
});

test("the kit uses roles and tokens that exist", () => {
  const css = ["app/globals.css", "components/achievements/platform-themes.module.css", ...readdirSync("styles").map((file) => `styles/${file}`)].map((file) => readFileSync(file, "utf8")).join("\n");
  // Set inline: the color picker's swatches, a screenshot's shape, what a shape turns into, the length of a progress bar, where a dialog grows from or a line begins and how long it is, the place in a row of what moves one after the other, where the mouse is, the size of a project's name, how much a section holds, the numbers of a year, how large a text or a form may be for what is in it, and the two colors of a palette.
  const inline = ["--seed-color", "--seed-on-color", "--ratio", "--morph-view", "--morph-hover", "--share", "--from", "--length", "--order", "--tools", "--mask-x", "--mask-y", "--low", "--low-lines", "--high", "--high-lines", "--tiles", "--rows", "--wide-pictures", "--tall-pictures", "--in-row", "--crowding", "--turn", "--letters", "--weeks", "--most", "--letters-wide", "--digits", "--shares", "--fit", "--outer", "--inner"];
  const defined = new Set([...inline, ...[...(css + kit).matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1])]);
  const missing = [...kit.matchAll(/var\((--[\w-]+)\)/g)].map((match) => match[1]).filter((name) => !defined.has(name));
  assert.deepEqual([...new Set(missing)], []);
  assert.doesNotMatch(kit, /#[\da-f]{3,8}\b|rgba?\(|transition:\s*all/i);
});

test("spatial curves never drive color or opacity in the kit", () => {
  assert.doesNotMatch(kit, /(?:opacity|color|shadow) var\(--m3-spatial/);
  assert.doesNotMatch(kit, /(?:transform|translate|scale|radius) var\(--m3-effects/);
});

test("no page is a size container while it loads", () => {
  // With one, the browser lays out the whole page before its fonts are there, and then once more. Sizes follow `--page-width`.
  const stylesheets = ["app", "components", "styles"].flatMap((folder) => readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".css")).map((file) => `${folder}/${file.replaceAll("\\", "/")}`));
  assert.ok(stylesheets.length > 30);
  const containers = stylesheets.filter((file) => /(?<![\w-])container(?:-type)?\s*:|\dcq(?:[bhiw]|min|max)\b/.test(readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "")));
  // Not there at first: a closed dialog.
  assert.deepEqual(containers.sort(), ["components/color-window.module.css", "components/projects/project-pictures.module.css"]);
});

test("no control leans on the browser's own title tooltip", () => {
  const files = readdirSync("components", { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".tsx"));
  assert.ok(files.length > 50);
  for (const file of files) assert.doesNotMatch(readFileSync(`components/${file}`, "utf8"), /<(?:a|abbr|button|div|img|input|label|li|Link|p|span|summary|time)\b(?:[^>]|=>)*?\stitle=/, file);
});

test("kit controls expose their name and state", () => {
  const icon = renderToStaticMarkup(<IconButton icon="close" aria-label="Close" />);
  assert.match(icon, /type="button"/);
  assert.match(icon, /aria-label="Close"/);
  assert.doesNotMatch(icon, /m3-swap/);
  const copy = (done: boolean) => renderToStaticMarkup(<IconButton icon="copy" done={done} aria-label="Copy" />);
  assert.match(copy(false), /<span class="m3-swap"><svg/);
  assert.match(copy(true), /<span class="m3-swap" data-on="true"><svg/);
  assert.match(renderToStaticMarkup(<FilterChip selected>All</FilterChip>), /aria-pressed="true"/);
  assert.doesNotMatch(renderToStaticMarkup(<FilterChip>Remove</FilterChip>), /aria-pressed/);
  assert.match(renderToStaticMarkup(<Switch checked={false} onChange={() => {}} aria-label="Sound" />), /<label[^>]*><input type="checkbox" aria-label="Sound"/);
});
