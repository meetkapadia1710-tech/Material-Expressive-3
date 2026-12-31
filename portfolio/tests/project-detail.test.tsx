import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectDetail } from "../components/projects/project-detail";
import { getProjectDetailContent, getAdjacentProjects } from "../lib/project-detail";
import nextConfig from "../next.config";
import sitemap from "../app/sitemap";
import { getProjectBySlug, getProjectPages, getPublicProjects, hasProjectDetails, projects, projectDetailCopy } from "../content/projects";
import type { Project } from "../content/types";
import { fitText, leadSize, splitLead, STORY_FORMS } from "../lib/project-story";
import { featureIcons } from "../lib/project-feature-icons";
import { projectForm } from "../lib/project-identity";
import { followJump, sectionAt, sectionStarts } from "../components/ui/section-nav";
import { readingEasing, wavePath } from "../lib/reading-line";
import { shareLink } from "../lib/share";

const render = (project: Project) => renderToStaticMarkup(<ProjectDetail project={project} previous={null} next={null} />);

test("null, blank strings, empty arrays and blank media do not create empty sections", () => {
  const project: Project = { ...projects[0], tagline: "\n ", problem: null, role: " ", stack: ["", " "], features: [], media: [{ kind: "image", src: " ", alt: "" }], challenges: "\n", lessons: null, repoUrl: " ", liveUrl: null, status: null, statusDetail: " " };
  const content = getProjectDetailContent(project);
  assert.deepEqual(content.sections, []);
  const html = render(project);
  assert.ok(!html.includes("<section") && !html.includes("<aside") && !html.includes("<nav"));
  assert.ok(!html.includes("<img") && !html.includes("<video"));
  assert.ok(!html.includes("null") && !html.includes("undefined"));
  assert.ok(!html.includes('href=" "'));
});

test("Hindsight renders only its supplied detail sections and repository", () => {
  const project = getProjectBySlug("hindsight")!;
  assert.deepEqual(getProjectDetailContent(project).sections.map((s) => s.id), ["project-problem", "project-reflection", "project-features"]);
  const html = render(project);
  assert.ok(html.includes('href="https://github.com/meetkapadia1710-tech/hindsight"'));
  for (const id of ["project-links", "project-role", "project-stack"]) assert.ok(html.includes(`id="${id}"`), `${id} is there`);
  // Its one screenshot is the hero, so there is no gallery with the same picture again.
  assert.ok(html.includes("/projects/hindsight/repo") && !html.includes('id="project-media"'));
  assert.ok(!html.includes('id="project-status"'));
  assert.ok(!html.includes(projectDetailCopy.demo));
});

test("LearnFlex omits what is absent from verified content", () => {
  const project = getProjectBySlug("learnflex")!;
  assert.deepEqual(getProjectDetailContent(project).sections.map((s) => s.id), ["project-problem", "project-reflection", "project-features"]);
  assert.ok(!render(project).includes('id="project-media"'));
  assert.ok(!render({ ...project, problem: null }).includes('id="project-problem"'));
});

test("optional problem, reflections, media and demo render when content is supplied", () => {
  // Reserved .test URLs are fixtures only, never added to portfolio content.
  const project: Project = { ...projects[0], problem: "A supplied problem statement.", role: "A supplied role.", challenges: "A supplied challenge.", lessons: "A supplied lesson.", repoUrl: "https://example.test/repository", liveUrl: "https://example.test/demo", media: [{ kind: "image", src: "/test-image.png", alt: "An illustrative test image" }, { kind: "video", src: "/test-video.mp4", alt: "An illustrative test video" }] };
  const html = render(project);
  for (const section of getProjectDetailContent(project).sections) {
    assert.ok(html.includes(`id="${section.id}"`));
    assert.ok(html.includes(`href="#${section.id}"`));
  }
  assert.ok(html.includes("A supplied challenge.") && html.includes("A supplied lesson."));
  assert.ok(html.includes('alt="An illustrative test image"'));
  assert.ok(html.includes("<video controls=") && !html.includes("autoPlay"));
  assert.ok(html.includes('href="https://example.test/repository"') && html.includes('href="https://example.test/demo"'));
});

test("the first sentence of a text leads, and long texts are smaller", () => {
  assert.deepEqual(splitLead("One thing. Then more. And more."), { lead: "One thing.", rest: "Then more. And more." });
  assert.deepEqual(splitLead("Built with Next.js 16 and more"), { lead: "Built with Next.js 16 and more", rest: null });
  assert.deepEqual([40, 41, 80, 81].map((length) => leadSize("x".repeat(length))), ["large", "medium", "medium", "small"]);
  assert.equal(fitText(100, 100), 1);
  assert.equal(fitText(400, 100), 0.5);
  assert.equal(fitText(1, 100), 1.2);
});

test("the story has every word of the project, and every outline once", () => {
  for (const project of getProjectPages()) {
    const html = render(project);
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    for (const part of [project.problem, project.role, project.challenges, project.lessons, ...(project.stack ?? [])]) if (part) {
      const words = renderToStaticMarkup(<>{part}</>).split(/\s+/).filter(Boolean);
      assert.ok(text.includes(words.join(" ")), `${project.slug}: ${part.slice(0, 40)}`);
    }
    const ids = [...html.matchAll(/<clipPath id="([\w-]+)"/g)].map(([, id]) => id);
    assert.equal(new Set(ids).size, ids.length, project.slug);
    for (const form of Object.values(STORY_FORMS)) assert.ok(!html.includes(`data-form="${form}"`) || ids.some((id) => id.includes(form)), `${project.slug}: ${form}`);
  }
});

test("either reflection field can render independently", () => {
  const lessonsOnly = render({ ...projects[0], challenges: null, lessons: "A supplied lesson." });
  assert.ok(lessonsOnly.includes('id="project-reflection"') && lessonsOnly.includes("A supplied lesson."));
  assert.ok(!lessonsOnly.includes(`>${projectDetailCopy.challenges}</h2>`));
  const challengesOnly = render({ ...projects[0], challenges: "A supplied challenge.", lessons: null });
  assert.ok(challengesOnly.includes('id="project-reflection"') && !challengesOnly.includes(`>${projectDetailCopy.lessons}</h2>`));
});

test("the optimizer shows measured results with their test conditions and trade-offs", () => {
  const html = render(getProjectBySlug("api-traffic-optimizer")!);
  assert.ok(html.includes('href="#project-benchmark"'));
  assert.ok(html.includes('id="project-benchmark"'));
  for (const detail of ["1,608 HTTP requests", "fixed 50 ms", "96.67%", "30.15%", "HTTP 503", "local synthetic workload"]) {
    assert.ok(html.includes(detail));
  }
  assert.ok(!render(getProjectBySlug("meetos")!).includes('id="project-benchmark"'));
});

test("concepts and prototypes explicitly remain unfinished on detail pages", () => {
  const concept = render(getProjectBySlug("hydrogen-ecosystem-map")!);
  assert.ok(concept.includes(projectDetailCopy.conceptNote) && concept.includes('id="project-status"'));
  const prototype = render({ ...projects[0], status: "prototype", statusDetail: null });
  assert.ok(prototype.includes(projectDetailCopy.prototypeNote));
});

test("previous and next follow public order, do not wrap, and exclude review-only projects", () => {
  assert.equal(getAdjacentProjects("repograde").previous, null);
  assert.equal(getAdjacentProjects("repograde").next?.slug, "hindsight");
  assert.equal(getAdjacentProjects("hindsight").previous?.slug, "repograde");
  assert.equal(getAdjacentProjects("hindsight").next?.slug, "playhub");
  assert.equal(getAdjacentProjects("robustvision-privacy-lens").next?.slug, "meetos");
  assert.deepEqual(getAdjacentProjects("receipt-scanner"), { previous: null, next: null });
  assert.equal(getAdjacentProjects("meetos").next, null);
  assert.deepEqual(getAdjacentProjects("missing"), { previous: null, next: null });
  assert.deepEqual(getAdjacentProjects("agrisetu", projects), { previous: null, next: null });
  const publicSlugs = new Set(getProjectPages().map((p) => p.slug));
  for (const project of getProjectPages()) {
    const adjacent = getAdjacentProjects(project.slug, [...projects].reverse());
    for (const neighbor of [adjacent.previous, adjacent.next]) if (neighbor) assert.ok(publicSlugs.has(neighbor.slug));
  }
  const { previous, next } = getAdjacentProjects("hindsight");
  const html = renderToStaticMarkup(<ProjectDetail project={getProjectBySlug("hindsight")!} previous={previous} next={next} />);
  const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map((match) => match[0]);
  assert.ok(anchors.some((tag) => tag.includes('href="/projects/repograde"') && tag.includes('rel="prev"')));
  assert.ok(anchors.some((tag) => tag.includes('href="/projects/playhub"') && tag.includes('rel="next"')));
});

test("the opening shows only actions with an address, and names each of several live sites", () => {
  const links = (slug: string) => [...(render(getProjectBySlug(slug)!).match(/id="project-links".*?<\/div>/s)?.[0] ?? "").matchAll(/<a [^>]*href="([^"]+)"[^>]*>(?:<svg.*?<\/svg>)?([^<]*)/gs)].map((match) => `${match[2]}: ${match[1]}`);
  assert.deepEqual(links("bd-buildcon-bhumi-developers"), ["BD Buildcon LLP: https://www.bdbuildcon.com/", "Bhumi Developers: https://www.bhumidevelopers.co.in/", "View code: https://github.com/meetkapadia1710-tech/BD_Buildcon"]);
  assert.deepEqual(links("repograde"), ["Visit live site: https://repo-grade-web.vercel.app"]);
  assert.deepEqual(links("hindsight"), ["View code: https://github.com/meetkapadia1710-tech/hindsight"]);
  for (const slug of ["wanderstay", "hydrogen-ecosystem-map"]) assert.deepEqual(links(slug), []);
});

/** The buttons of the toolbar by their names, with what they open. */
function toolbarOf(slug: string) {
  const html = renderToStaticMarkup(<ProjectDetail project={getProjectBySlug(slug)!} {...getAdjacentProjects(slug)} />);
  const toolbar = html.match(/<div class="[^"]*" role="toolbar".*?(?=<nav|$)/)![0];
  return { toolbar, controls: Array.from(toolbar.matchAll(/<(a|button)\b[^>]*>/g), ([tag]) => [tag.match(/aria-label="([^"]*)"/)![1], tag.match(/href="([^"]*)"/)?.[1] ?? null]) };
}

test("the toolbar leads back, shows pictures only where there are some, shares, and goes on to the next project", () => {
  const { toolbar, controls } = toolbarOf("repograde");
  assert.deepEqual(controls, [["All projects", "/projects"], ["Screenshots", null], ["Share project", null], ["Next project, Hindsight", "/projects/hindsight"], ["Visit live site (opens in new tab)", getProjectBySlug("repograde")!.liveUrl]]);
  assert.match(toolbar, /aria-label="Project actions"/);
  assert.ok(toolbar.includes('data-returns="true"') && toolbar.includes('rel="noopener noreferrer"'), "the way back opens the list where it was left");
  assert.ok(!toolbarOf("wanderstay").controls.some(([name]) => name === "Screenshots"));
  // The last project has no next one.
  assert.ok(!toolbarOf(getProjectPages().at(-1)!.slug).controls.some(([name]) => name!.startsWith("Next project")));
});

test("the big button of the toolbar is the live site, the buttons with their names where there are several, or else the code", () => {
  assert.deepEqual(toolbarOf("bd-buildcon-bhumi-developers").controls.at(-1), ["Explore the project", "#project-links"]);
  assert.deepEqual(toolbarOf("hindsight").controls.at(-1), ["View code (opens in new tab)", "https://github.com/meetkapadia1710-tech/hindsight"]);
  const { toolbar } = toolbarOf("wanderstay");
  assert.ok(toolbar.includes('data-alone="true"') && !toolbar.includes("target="), "nothing to open: the bar stands alone");
});

test("a link goes to the phone's share sheet, and closing that says nothing", async (context) => {
  const shared: unknown[] = [];
  const before = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  context.after(() => { if (before) Object.defineProperty(globalThis, "navigator", before); });
  const phone = (share?: () => Promise<void>) => Object.defineProperty(globalThis, "navigator", { configurable: true, value: { share: share && ((data: unknown) => { shared.push(data); return share(); }) } });
  phone(async () => {});
  assert.equal(await shareLink("RepoGrade", "https://example.com/a"), "shared");
  assert.deepEqual(shared, [{ title: "RepoGrade", url: "https://example.com/a" }]);
  phone(async () => { throw new DOMException("closed", "AbortError"); });
  assert.equal(await shareLink("RepoGrade", "https://example.com/a"), null);
  // Here is no clipboard either. tests/responsive.mjs copies for real.
  phone(async () => { throw new DOMException("not here", "NotAllowedError"); });
  assert.equal(await shareLink("RepoGrade", "https://example.com/a"), "failed");
  phone();
  assert.equal(await shareLink("RepoGrade", "https://example.com/a"), "failed");
});

test("an idea with nothing but a name has no page, and its old address goes to the list", async () => {
  const names = getPublicProjects().filter((project) => !hasProjectDetails(project));
  assert.deepEqual(names.map(({ slug }) => slug), ["coastal-blue-carbon", "green-hydrogen-credits", "peer-skill-swap", "pocket-noticeboard", "receipt-scanner"]);
  assert.deepEqual(await nextConfig.redirects?.(), names.map(({ slug }) => ({ source: `/projects/${slug}`, destination: "/projects", permanent: false })));
  const addresses = sitemap().map(({ url }) => new URL(url).pathname);
  for (const { slug } of names) {
    assert.equal(getProjectBySlug(slug), null);
    assert.ok(!addresses.includes(`/projects/${slug}`), slug);
  }
  for (const { slug } of getProjectPages()) assert.ok(addresses.includes(`/projects/${slug}`), slug);
});

test("every project page opens in its own color with a large form, and its main screenshot or its icon on it", () => {
  for (const project of getProjectPages()) {
    const html = render(project);
    const stage = html.slice(html.indexOf("<header"), html.indexOf("</header>"));
    const hasPicture = Boolean(project.media?.length);
    const { form } = projectForm(project);
    assert.ok(stage.includes(`data-form="${form}" style="clip-path:url(#form-${form})"`) && html.includes(`<clipPath id="form-${form}"`), project.slug);
    assert.equal(stage.includes("<img"), hasPicture, project.slug);
    assert.equal(stage.includes('class="mark"'), !hasPicture, project.slug);
    // What moves over from the card (lib/shared-project.ts).
    assert.deepEqual(Array.from(stage.matchAll(new RegExp(`data-project="${project.slug}" data-part="(\\w+)"`, "g")), ([, part]) => part), ["panel", "title", "shape", ...(hasPicture ? ["picture"] : [])], project.slug);
    assert.equal(html.match(/<h1/g)?.length, 1, project.slug);
  }
});

test("a page ends with the next project in its color, and the last page with the one before it", () => {
  const nav = (slug: string) => renderToStaticMarkup(<ProjectDetail project={getProjectBySlug(slug)!} {...getAdjacentProjects(slug)} />).match(/<nav[^>]*aria-label="Previous and next projects".*?<\/nav>/)![0];
  const large = (slug: string) => { const [link] = nav(slug).match(/<a [^>]*class="next [^>]*>/)!; return ["href", "rel", "data-project-accent", "data-part"].map((name) => link.match(new RegExp(` ${name}="([^"]*)"`))![1]); };
  assert.deepEqual(large("repograde"), ["/projects/hindsight", "next", "hindsight", "panel"]);
  assert.deepEqual(large("meetos"), ["/projects/robustvision-privacy-lens", "prev", "robustvision-privacy-lens", "panel"]);
  assert.ok(nav("hindsight").includes("Next project") && /rel="prev".*Previous project/.test(nav("hindsight")));
  assert.ok(!nav("repograde").includes("Previous project") && !nav("meetos").includes("Next project"));
  // Its form turns under a finger. On its page it turns back (lib/shapes/change-form.ts).
  assert.match(nav("repograde"), /data-form="\w+" data-change="\w+"/);
});

test("each feature is a tile with a form of its own", () => {
  const html = render(getProjectBySlug("meetos")!);
  const tiles = Array.from(html.match(/<ul class="features".*?<\/ul>/)![0].matchAll(/data-form="(\w+)"/g), ([, form]) => form);
  assert.equal(tiles.length, 5);
  assert.equal(new Set(tiles).size, 5);
  assert.ok(html.includes('data-count="odd"'), "the last of an odd number is as wide as two");
  assert.ok(tiles.every((form) => html.includes(`<clipPath id="form-${form}"`)));
});

test("every feature has its own icon", () => {
  for (const project of getPublicProjects()) {
    const icons = featureIcons[project.slug] ?? [];
    assert.equal(icons.length, project.features?.length ?? 0, project.slug);
    assert.equal(new Set(icons).size, icons.length, project.slug);
  }
});

test("the section being read follows the page, also for sections that end below the last scroll position", () => {
  const at = (landings: number[], maxScroll: number) => (y: number) => sectionAt(sectionStarts(landings, maxScroll), y);
  const read = at([500, 1000, 1500, 1800, 1900], 1200);
  assert.deepEqual([0, 460, 940, 960].map(read), [0, 0, 0, 1]);
  // The last three share what is left of the page, and the last one is reached before its very end.
  assert.deepEqual([1049, 1050, 1100, 1149, 1150, 1200].map(read), [1, 2, 3, 3, 4, 4]);
  assert.equal(at([100, 900], 2000)(890), 1);
  assert.equal(sectionAt([], 0), 0);
});

test("a clicked link stays marked on the way to its section, until the page goes somewhere else", () => {
  const arrives = followJump();
  assert.ok([900, 400, 2, 0, 30, 48].every(arrives), "it may land a little off");
  assert.equal(arrives(49), false);
  assert.deepEqual([900, 500, 540, 560].map(followJump()), [true, true, true, false], "the reader turned back halfway");
});

test("the reading line passes a link when the turn of its section begins", () => {
  assert.equal(readingEasing([0, 300, 900], [0, .25, .75], 1200), "linear(0, 0.0000 0.00%, 0.2500 25.00%, 0.7500 75.00%, 1)");
  // A row's line starts a little after its first link.
  assert.equal(readingEasing([100], [-.1], 1000), "linear(0, 0.0000 10.00%, 1)");
  // A whole number of half waves, so it ends in the middle.
  assert.equal(wavePath(50, 5, 3, false), "M0 5q8.33 6 16.67 0t16.67 0t16.67 0");
  assert.equal(wavePath(40, 5, 3, true), "M5 0q6 10 0 20t0 20");
});
