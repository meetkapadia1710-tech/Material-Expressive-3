import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { IntroArt } from "../components/motion/intro-art";
import { POSTER_FORMS } from "../lib/home-forms";
import { INTRO_FORMS, introOutlines } from "../lib/intro-forms";
import { INTRO_COUNT_MS, INTRO_DURATION_MS, INTRO_LANDING_MS, INTRO_MINIMUM_MS } from "../lib/preload-manager";
import { shapeReach } from "../lib/shapes/material-shapes";

const html = renderToStaticMarkup(<IntroArt />);

test("the loader ends with the form the poster starts with", () => {
  assert.equal(INTRO_FORMS.at(-1), POSTER_FORMS[0]);
  const { center, reach } = shapeReach(POSTER_FORMS[0], 144);
  const last = introOutlines().at(-1)!;
  reach.forEach((value, ray) => assert.ok(Math.abs(value - last[ray % last.length]) < 0.1, `Ray ${ray}`));
  // The middle that intro.css, poster.css and the script turn it around, and the step after which it looks the same.
  assert.ok(Math.abs(center[1] - 50.99) < 0.01);
  assert.equal(last.length / 144 * 360, 40);
});

test("the outlines are small, repeat themselves around the form, and none reaches further than the last", () => {
  const outlines = introOutlines();
  const most = Math.max(...outlines.at(-1)!);
  for (const outline of outlines) {
    assert.equal(144 % outline.length, 0);
    assert.ok(Math.max(...outline) <= most + 0.01);
  }
  assert.ok(outlines.flat().length < 80);
  assert.ok(html.includes(`data-outlines="${JSON.stringify(outlines)}"`));
});

test("the number is a picture; the progress bar and the button are what a screen reader gets", () => {
  const picture = html.slice(html.indexOf('<div class="intro-picture" aria-hidden="true">'), html.indexOf("<p "));
  assert.equal(picture.match(/class="intro-digits"/g)?.length, 2);
  assert.ok(!picture.includes("<button") && !picture.includes("role="));
  assert.match(html, /role="progressbar" aria-label="Loading portfolio" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"/);
  assert.match(html, /<button [^>]*type="button"[^>]*>Skip intro<\/button>/);
});

test("there is time to count and to land", () => {
  assert.ok(INTRO_COUNT_MS <= INTRO_MINIMUM_MS);
  assert.ok(INTRO_MINIMUM_MS + INTRO_LANDING_MS < INTRO_DURATION_MS);
});
