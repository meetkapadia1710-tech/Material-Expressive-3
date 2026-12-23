import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import "./css-modules";
import ProjectsPage from "../app/projects/page";
import { HomePage } from "../components/home/home-page";
import { ProjectDetail } from "../components/projects/project-detail";
import { SiteFooter } from "../components/site-footer";
import { getProjectPages } from "../content/projects";

const internal = /unverified|needs review|under review|awaiting review|before publishing|unconfirmed/i;

test("a visitor never reads a note that was meant for us", () => {
  const pages: [string, ReactNode][] = [
    ["Home", <HomePage key="home" />],
    ["Projects", <ProjectsPage key="projects" />],
    ["footer", <SiteFooter key="footer" />],
    ...getProjectPages().map((project): [string, ReactNode] => [project.slug, <ProjectDetail key={project.slug} project={project} previous={null} next={null} />]),
  ];
  for (const [name, page] of pages) assert.doesNotMatch(renderToStaticMarkup(page), internal, name);
});

test("no text for the site has such a note in it", () => {
  for (const file of readdirSync("content").filter((name) => name.endsWith(".ts") && name !== "types.ts")) {
    // Comments do not reach the site. `verification` only decides what to leave out.
    const text = readFileSync(`content/${file}`, "utf8").replace(/^\s*\/\/.*$/gm, "").replaceAll('verification: "unverified"', "");
    assert.doesNotMatch(text, internal, file);
  }
});
