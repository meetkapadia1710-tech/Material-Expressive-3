import "./css-modules";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectStage } from "../components/projects/project-stage";
import { getProjectPages } from "../content/projects";
import { NAME_LINE, fitName, nameWidth, splitName } from "../lib/name-lines";
import { getProjectDetailContent } from "../lib/project-detail";

const names = getProjectPages().map(({ name }) => splitName(name).main);

test("a project's name is as large as its room allows, and no line is wider or higher than that", () => {
  for (const name of names) for (const height of [0.24, 0.62]) {
    const { lines, size } = fitName(name, height);
    assert.equal(lines.join(" "), name, "every word is there, in its order");
    assert.ok(lines.every((line) => nameWidth(line) * size <= 0.99), `${name}: ${lines.join(" | ")}`);
    assert.ok(size * lines.length * NAME_LINE <= height + 0.001, name);
    // Nothing left to grow into, in one of the two directions.
    assert.ok(Math.max(...lines.map(nameWidth)) * size > 0.97 || size * lines.length * NAME_LINE > height - 0.001, name);
  }
});

test("a name breaks where it reads well: more lines only for clearly larger letters", () => {
  const linesOf = (name: string, height: number) => fitName(name, height).lines;
  assert.deepEqual(linesOf("RepoGrade", 0.62), ["RepoGrade"]);
  assert.deepEqual(linesOf("BD Buildcon LLP & Bhumi Developers", 0.24), ["BD Buildcon LLP", "& Bhumi Developers"]);
  assert.deepEqual(linesOf("BD Buildcon LLP & Bhumi Developers", 0.62), ["BD Buildcon", "LLP & Bhumi", "Developers"]);
  assert.deepEqual(linesOf("RobustVision / Privacy Lens", 0.62), ["RobustVision /", "Privacy Lens"]);
  assert.ok(fitName("API Traffic Optimizer", 0.62).size > fitName("API Traffic Optimizer", 0.24).size, "a narrow column has room for a higher name");
  // Letters the font does not have still take up room.
  assert.ok(nameWidth("漢字") > 1);
});

test("a second name in brackets is small and stays part of the title", () => {
  assert.deepEqual(splitName("PlayHub (PickleRage)"), { main: "PlayHub", other: "(PickleRage)" });
  assert.deepEqual(splitName("RepoGrade"), { main: "RepoGrade", other: null });
  for (const project of getProjectPages()) {
    const html = renderToStaticMarkup(<ProjectStage project={project} content={getProjectDetailContent(project)} />);
    const title = html.match(/<h1>(.*?)<\/h1>/)![1].replace(/<[^>]+>/g, "").replaceAll("&amp;", "&");
    assert.equal(title.replace(/\s+/g, " "), project.name, "what a screen reader says");
  }
});

test("the sizes are worked out for the letters that are shown", () => {
  const css = readFileSync("components/projects/project-stage.module.css", "utf8");
  assert.match(css, new RegExp(`\\.name \\{[^}]*font: 750 1em/${String(NAME_LINE).slice(1)} var\\(--display\\)[^}]*letter-spacing: -\\.045em`));
});
