import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AchievementDetails } from "../components/achievements/achievement-details";
import { AchievementsPage } from "../components/achievements/achievements-page";
import { certifications } from "../content/achievements";
import { certificatesOf } from "../lib/certificate-looks";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";

test("a badge shows the year of its certificate, and neighbors never look the same", () => {
  const badges = certificatesOf(certifications);
  assert.deepEqual(badges.map(({ year }) => year), certifications.map(({ dateLabel }) => dateLabel!.match(/\d{4}/)![0]));
  const many = certificatesOf([...certifications, ...certifications]);
  many.slice(1).forEach(({ form, tone }, index) => assert.ok(form !== many[index].form && tone !== many[index].tone));
  assert.ok(badges.every(({ form, change }) => form !== change));
  // Without a date there is no year, and none is made up.
  assert.equal(certificatesOf([{ ...certifications[0], dateLabel: null, startDate: null }])[0].year, null);
});

/** Every topic, document and link of every certificate. */
function assertDetails(html: string) {
  for (const { description, skills, technologies, documents } of certifications) {
    for (const text of [description, ...technologies ?? skills ?? [], ...(documents ?? []).map(({ label }) => label)]) if (text) assert.ok(html.includes(renderToStaticMarkup(<>{text}</>)), text);
    for (const { url } of documents ?? []) if (url) assert.ok(html.includes(`href="${renderToStaticMarkup(<>{url}</>)}"`), url);
  }
}

test("every certificate is a button with its name, issuer and year, on a form that has its outline", () => {
  const html = renderToStaticMarkup(<AchievementsPage />);
  const section = html.slice(html.indexOf('id="achievement-certifications"'));
  for (const { title, organization, year } of certificatesOf(certifications)) {
    const text = (value: string) => renderToStaticMarkup(<>{value}</>);
    assert.ok(section.includes(`aria-haspopup="dialog" aria-label="${text([title, organization, year].join(", "))}"`), title);
    assert.ok(section.includes(`<h3>${text(title)}</h3><p>${text(organization!)}</p>`), title);
  }
  // Without scripts every certificate is a tile with all of its details, once.
  const [plain, ...others] = Array.from(html.matchAll(/<noscript>(.*?)<\/noscript>/gs), ([, tiles]) => tiles);
  assert.equal(others.length, 0);
  assert.equal(plain.match(/<li class="tile"/g)?.length, certifications.length);
  assertDetails(plain);
  const outlines = [...html.matchAll(/<clipPath id="form-(\w+)"/g)].map(([, form]) => form);
  assert.equal(new Set(outlines).size, outlines.length, "each outline is there once");
  for (const [, form] of html.matchAll(/url\(#form-(\w+)\)/g)) assert.ok(outlines.includes(form), form);
});

test("the details keep every document, link and ID", () => {
  const html = certifications.map((entry) => renderToStaticMarkup(<AchievementDetails entry={entry} />)).join("");
  assertDetails(html);
  assert.match(html, /<a class="m3-chip" href="\/certificates\/nvidia-deep-learning.pdf">/);
  // One real ID. "Delta Full Stack Certificate" and "IIT Bombay Workshop Certificate" are names, not IDs.
  assert.equal(html.match(/Copy credential/g)?.length, 1);
  assert.ok(html.includes("ID iCYD7o…pwJA"));
  assert.ok(!html.includes("Delta Full Stack Certificate") && !html.includes("IIT Bombay Workshop Certificate"));
});

test("the year on a badge can be read in every palette", () => {
  const rules = colorRules("components/achievements/certificates.module.css");
  for (const look of palettes) for (let tone = 0; tone < 4; tone += 1) {
    const own = colorsIn(rules.filter(({ selector }) => tone ? selector.includes(`[data-tone="${tone}"]`) || /\.tone$/.test(selector) : /\.tone$/.test(selector)), look);
    assert.ok(contrast(own["--strong"], own["--on-strong"]) >= 4.5, `${look.theme} ${look.palette}, tone ${tone} ${own["--strong"]} ${own["--on-strong"]}`);
  }
});
