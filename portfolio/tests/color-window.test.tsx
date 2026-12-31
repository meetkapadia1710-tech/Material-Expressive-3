import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ColorWindow from "../components/color-window";
import { interfaceCopy } from "../content/interface";
import { createDynamicColorRecord } from "../lib/dynamic-colors";
import { DialogSource } from "../lib/grow-from-source";
import { paletteLooks, PHOTO_FORM } from "../lib/palette-looks";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";

const { colors: copy } = interfaceCopy;

test("a palette is shown in the colors that it gives the site", () => {
  for (const { seed, tint, label } of copy.presets) assert.equal(tint, createDynamicColorRecord(seed)!.light["inverse-primary"], label);
  // Told apart by their forms too, not only by color.
  assert.equal(new Set([...paletteLooks.map(({ form }) => form), PHOTO_FORM]).size, paletteLooks.length + 1);
  for (const { label, form, heart } of paletteLooks) assert.notEqual(form, heart, label);
});

test("everything in the window can be seen in every palette", () => {
  const rules = colorRules("components/color-window.module.css");
  const own = rules.filter(({ selector }) => selector.endsWith(".dialog"));
  assert.equal(own.length, 3);
  const picker = colorRules("styles/themes.css").flatMap(({ colors }) => Object.keys(colors));
  assert.ok(!picker.includes("--picker-default-violet"), "written out, the same in every palette");
  for (const look of palettes) {
    const colors = colorsIn(own, look);
    for (const [front, back, least] of [["--on-ground", "--ground", 4.5], ["--title", "--ground", 4.5], ["--on-main", "--main", 4.5], ["--main", "--ground", 3], ["--on-ground", "--soft", 4.5], ["--title", "--soft", 3]] as const) {
      assert.ok(contrast(colors[front], colors[back]) >= least, `${front} on ${back}, ${look.theme} ${look.palette}: ${colors[front]} ${colors[back]}`);
    }
    // In the dark the light color of a palette is outside.
    for (const { seed, tint, label } of copy.presets) {
      assert.ok(contrast(seed, tint) >= 3, label);
      assert.ok(contrast(look.theme === "dark" ? tint : seed, colors["--ground"]) >= 3, `${label}, ${look.theme} ${look.palette} on ${colors["--ground"]}`);
    }
  }
});

test("the window has one choice of palettes and one of themes, and says what happens to a photo", () => {
  const html = renderToStaticMarkup(<ColorWindow open source={new DialogSource()} onDismiss={() => {}} />);
  const radios = [...html.matchAll(/<button [^>]*role="radio"[^>]*>/g)].map(([button]) => button);
  assert.equal(radios.length, copy.presets.length + 1);
  // Without a choice it is the site's own palette, and Tab stops at that one only.
  assert.deepEqual(radios.map((radio) => radio.includes('aria-checked="true"')), radios.map((_, index) => index === 0));
  assert.deepEqual(radios.map((radio) => radio.includes('tabindex="0"')), radios.map((_, index) => index === 0));
  assert.equal(html.match(/type="radio"/g)?.length, 3);
  assert.equal(html.match(/<(input|button)[^>]*type="color"/g)?.length, 1);
  const [, note] = html.match(/aria-describedby="([^"]+)"/)!;
  assert.ok(html.includes(`id="${note}"`) && html.includes(copy.photoNote));
});
