import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactPage } from "../components/contact/contact-page";
import { TextField } from "../components/ui/text-field";
import { contactCopy, contactTopics } from "../content/contact";
import { links } from "../content/links";
import { topicLooks } from "../lib/contact-looks";
import { contactLimits } from "../lib/contact-validation";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";

const html = renderToStaticMarkup(<ContactPage />).replaceAll("&amp;", "&").replaceAll("&#x27;", "'");
const tag = (id: string) => html.match(new RegExp(`<(?:input|textarea)[^>]*id="${id}"[^>]*>`))?.[0] ?? "";

test("every contact field has its label, type, autocomplete and limit", () => {
  for (const [name, type, autocomplete] of [["name", null, "name"], ["email", "email", "email"], ["subject", null, "off"], ["message", null, null]] as const) {
    const field = tag(`contact-${name}`);
    assert.ok(html.includes(`for="contact-${name}">${contactCopy[name]}</label>`), name);
    assert.match(field, new RegExp(`maxlength="${contactLimits[name]}"`, "i"));
    assert.ok(field.includes('required=""'), name);
    assert.ok(field.includes('aria-invalid="false"'), name);
    if (type) assert.ok(field.includes(`type="${type}"`), name);
    if (autocomplete) assert.match(field, new RegExp(`autocomplete="${autocomplete}"`, "i"));
  }
  assert.ok(html.includes("0/5,000"));
});

test("the contact page starts without a result, and offers every topic and direct link", () => {
  assert.ok(!html.includes(contactCopy.sentTitle));
  assert.ok(!html.includes('role="alert"'));
  assert.equal(html.match(/type="submit"/g)?.length, 1);
  for (const topic of contactTopics) assert.ok(html.includes(topic.label), topic.id);
  for (const link of [links.email, links.github, links.linkedin]) assert.ok(html.includes(`href="${link.href}"`), link.id);
  assert.ok(html.includes('aria-label="Copy email"'));
  assert.ok(html.includes('href="/resume"'));
  assert.equal(contactCopy.titleParts.join(" "), contactCopy.title);
  assert.ok(contactCopy.description.endsWith(contactCopy.invitation));
});

test("the send button holds its own indicator, and each profile link its own shape", () => {
  const send = html.match(/<button[^>]*type="submit".*?<\/button>/s)?.[0] ?? "";
  assert.ok(send.includes('<span class="m3-loading" aria-hidden="true"><span></span></span>'));
  assert.ok(send.includes(contactCopy.send));
  assert.doesNotMatch(send, /aria-disabled|aria-busy/);
  assert.equal(html.match(/<a [^>]*data-shape-scope="true"/g)?.length, 3);
  assert.equal(html.match(/<button[^>]*aria-label="Copy email".*?<\/button>/s)?.[0].match(/<svg/g)?.length, 2, "copy, and the check it turns into");
});

test("every topic is a round button with a look of its own, for the page as well", () => {
  const rules = colorRules("components/contact/contact-page.module.css");
  assert.deepEqual(Object.keys(topicLooks), contactTopics.map(({ id }) => id));
  assert.equal(new Set(Object.values(topicLooks).map(({ form }) => form)).size, contactTopics.length);
  for (const { id, label, short } of contactTopics) {
    // Whoever says what they see to their device has to be understood.
    assert.ok(label.toLowerCase().includes(short.toLowerCase()), id);
    assert.match(html, new RegExp(`<button [^>]*aria-pressed="false" aria-label="${label}"[^>]*>.*?<span>${short}</span></button>`), id);
    assert.ok(html.includes(`<clipPath id="form-${topicLooks[id].form}"`), id);
    for (const look of palettes) {
      const pair = colorsIn(rules.filter(({ selector }) => selector.includes(`data-topic="${id}"`)), look);
      const [stage, onStage, form, onForm] = ["--stage", "--on-stage", "--form", "--on-form"].map((name) => pair[name]);
      const where = `${id}, ${look.theme} ${look.palette}`;
      assert.ok(contrast(stage, onStage) >= 4.5, `words on the color: ${where}`);
      assert.ok(contrast(form, onForm) >= 4.5, `the icon on the form: ${where}`);
      assert.ok(contrast(stage, form) >= 1.2, `the form on the color: ${where}`);
    }
  }
});

test("a text field ties its error to the input and shows it in place of the hint", () => {
  const field = (error?: string) => renderToStaticMarkup(<TextField id="a" label="Name" value="" hint="Any name" error={error} onChange={() => {}} />);
  assert.ok(field().includes('<p id="a-support">Any name</p>'));
  assert.ok(field().includes('aria-describedby="a-support"'));
  const wrong = field("Enter a name.");
  assert.ok(wrong.includes('<p id="a-support">Enter a name.</p>'));
  assert.ok(wrong.includes('aria-invalid="true"'));
  // The hint only keeps its room, so the form does not move.
  assert.equal(wrong.match(/Any name/g)?.length, 1);
  assert.ok(wrong.includes('<p aria-hidden="true" data-room="">Any name</p>'));
});

test("a text field says out loud only when the limit is close", () => {
  const said = (length: number) => renderToStaticMarkup(<TextField id="a" label="Note" value={"x".repeat(length)} maxLength={1000} count onChange={() => {}} />).match(/aria-live="polite">([^<]*)</)?.[1];
  assert.equal(said(0), "");
  assert.equal(said(900), "");
  assert.equal(said(960), "Fewer than 50 characters left");
  assert.equal(said(1000), "No characters left");
});
