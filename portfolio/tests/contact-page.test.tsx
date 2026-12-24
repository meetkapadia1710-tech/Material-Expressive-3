import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactPage } from "../components/contact/contact-page";
import { TextField } from "../components/ui/text-field";
import { contactCopy, contactTopics } from "../content/contact";
import { links } from "../content/links";
import { contactLimits } from "../lib/contact-validation";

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
  assert.equal(html.match(/data-shape-scope="true"/g)?.length, 3);
  assert.equal(html.match(/<button[^>]*aria-label="Copy email".*?<\/button>/s)?.[0].match(/<svg/g)?.length, 2, "copy, and the check it turns into");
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
