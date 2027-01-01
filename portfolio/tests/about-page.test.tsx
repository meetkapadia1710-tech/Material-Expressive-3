import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AboutPage } from "../components/about/about-page";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";
import { principleForms } from "../lib/principle-looks";
import { aboutCopy, profile } from "../content/profile";
import { experience } from "../content/achievements";
import { skills } from "../content/skills";

const suppliedBio = "I'm a Computer Science undergraduate at IIIT Vadodara with a strong interest in building practical software products. I enjoy working across the software development process, from creating responsive interfaces to implementing backend logic, designing data flows, and integrating external services. My interests include full-stack development, backend systems, database engineering, data structures and algorithms, and applied artificial intelligence. I believe the best way to learn software engineering is to build, test, debug, and continuously improve real projects.";
const render = () => renderToStaticMarkup(<AboutPage />);

test("About preserves the exact supplied bio independently of Home copy", () => {
  assert.equal(aboutCopy.bio, suppliedBio);
  const text = render().replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'");
  assert.ok(text.includes(suppliedBio));
  assert.equal(profile.description, "I'm a Computer Science undergraduate at IIIT Vadodara interested in full-stack development, backend engineering, databases, and applied AI/ML. I enjoy turning ideas into functional products, exploring system design, and solving challenging programming problems.");
});

test("About renders every section and no placeholder", () => {
  const html = render();
  const sections = [...html.matchAll(/<section[^>]*id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(sections, ["about-bio", "about-education", "about-experience", "about-principles", "about-campus", "about-learning", "about-next"]);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((html.match(/<h2\b/g) ?? []).length, 7);
  assert.ok(!html.includes("A little more, soon.") && !html.includes("null") && !html.includes("undefined"));
});

test("education and internship use supplied facts without an invented CGPA scale or document links", () => {
  const html = render();
  assert.ok(html.includes(profile.education.institution) && html.includes(profile.education.field));
  // React can separate adjacent text nodes with comments; remove them for text comparison.
  const text = html.replace(/<!--.*?-->/g, "");
  assert.ok(text.includes("2024–2028") && text.includes("<dd>8.5</dd>"));
  for (const item of experience.filter((item) => item.visibility === "public")) {
    assert.ok(html.includes(item.title));
    if (item.organization) assert.ok(html.includes(item.organization));
    if (item.description) assert.ok(html.includes(item.description));
    if (item.dateLabel) assert.ok(html.includes(item.dateLabel));
    for (const document of item.documents ?? []) assert.ok(html.includes(document.label));
  }
  assert.equal(profile.education.cgpaScale, null);
  assert.ok(!/<a (?!href="#about-)/.test(html)); // Current certificate/recommendation URLs are unknown.
});

test("campus, current learning and future interests come only from the content layer", () => {
  const html = render();
  for (const community of profile.campus) assert.ok(html.includes(community));
  for (const topic of skills.find((group) => group.id === "learning")!.items) assert.ok(html.includes(topic));
  for (const topic of aboutCopy.exploreNext) {
    assert.ok(suppliedBio.toLowerCase().includes(topic.toLowerCase()));
    assert.ok(html.includes(topic));
  }
});

test("education entries render exact percentages and screen-reader contexts from the content layer", () => {
  const html = render();
  assert.ok(aboutCopy.schools && aboutCopy.schools.length === 2);
  for (const school of aboutCopy.schools) {
    assert.ok(html.includes(school.institution));
    assert.ok(html.includes(school.qualification));
    assert.ok(html.includes(school.classLevel));
    assert.ok(html.includes(school.score));
    assert.ok(html.includes(school.screenReaderText));
  }
  assert.ok(html.includes("89.8%"));
  assert.ok(html.includes("92.33%"));
  assert.ok(html.includes("Class XII, 2024, 89.8 percent"));
  assert.ok(html.includes("Class X, 2022, 92.33 percent"));
});

test("the bio opens with its own first sentence", () => {
  const opening = render().match(/<span class="opening">([^<]*)<\/span>/)?.[1].replaceAll("&#x27;", "'");
  assert.equal(opening, "I'm a Computer Science undergraduate at IIIT Vadodara with a strong interest in building practical software products.");
});

test("one entry is marked as current, in words too, and a status is not repeated on every topic", () => {
  const html = render();
  assert.equal(html.match(/aria-current="step"/g)?.length, 1);
  assert.equal(html.match(/<li [^>]*aria-current="step"[^>]*>.*?<p class="tile-lead">Late 2026, current<br\/>/g)?.length, 1);
  assert.equal(html.match(/Core Focus/g)?.length, 1);
  assert.equal(html.match(/In progress/g)?.length, 1);
});

test("community cards state the membership period and no role", () => {
  const campus = render().match(/<section[^>]*id="about-campus".*?<\/section>/s)![0];
  for (const community of aboutCopy.campusCommunities) assert.ok(campus.includes(community.period));
  assert.doesNotMatch(campus, /\b(lead|leader|coordinator|president|head|founder|organi[sz]er)\b/i);
});

test("how I build is one panel: a button for each principle, and all of the texts in the page", () => {
  const html = render();
  const panel = html.slice(html.indexOf('id="about-principles"')).split("</section>")[0];
  const tabs = panel.match(/<button[^>]*role="tab"[^>]*>/g) ?? [];
  assert.equal(tabs.length, aboutCopy.principles.length);
  assert.deepEqual(tabs.map((tab) => tab.includes('aria-selected="true"')), [true, false, false, false]);
  assert.deepEqual(tabs.map((tab) => tab.includes('tabindex="0"')), [true, false, false, false]);
  const text = panel.replace(/<br[^>]*>/g, "").replace(/<[^>]*>/g, "").replaceAll("&amp;", "&");
  for (const { id, title, short, description } of aboutCopy.principles) {
    assert.ok(panel.includes(`aria-controls="principle-${id}"`) && panel.includes(`role="tabpanel" id="principle-${id}" aria-labelledby="principle-${id}-tab"`), id);
    assert.ok(text.includes(title) && text.includes(description) && panel.includes(`>${short}</span>`), id);
  }
  // Only the text that can be seen can be reached.
  assert.equal(panel.match(/inert=""/g)?.length, 3);
  for (const form of principleForms) assert.equal(html.split(`<clipPath id="form-${form}"`).length, 2, form);
});

test("how I build can be read in every palette, whichever principle is picked", () => {
  const rules = colorRules("components/about/how-i-build.module.css");
  for (const look of palettes) for (let index = 0; index < aboutCopy.principles.length; index += 1) {
    const own = colorsIn(rules.filter(({ selector }) => /\.panel(?:\[|$)/.test(selector) && (!selector.includes("data-picked") || selector.includes(`data-picked="${index}"`))), look);
    const where = `${index}, ${look.theme} ${look.palette}`;
    assert.ok(contrast(own["--field"], own["--on-field"]) >= 4.5, `words on the color: ${where}`);
    assert.ok(contrast(own["--form"], own["--on-form"]) >= 4.5, `the icon on the form: ${where}`);
    // The name is at least 40px high, and bold.
    assert.ok(contrast(own["--field"], own["--letters"]) >= 3, `the name: ${where} ${contrast(own["--field"], own["--letters"])}`);
    assert.ok(contrast(own["--field"], own["--form"]) >= 3, `the form that is picked: ${where}`);
  }
});
