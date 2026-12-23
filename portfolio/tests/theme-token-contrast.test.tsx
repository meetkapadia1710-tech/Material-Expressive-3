import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createDynamicColorRecord } from "../lib/dynamic-colors";

const css = readFileSync(new URL("../styles/themes.css", import.meta.url), "utf8");

function luminance(hex: string) {
  const channels = hex.slice(1).match(/.{2}/g)!.map((value) => parseInt(value, 16) / 255)
    .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(first: string, second: string) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

function mix(base: string, layer: string, share: number) {
  const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
  return `#${[1, 3, 5].map((at) => Math.round(channel(base, at) * (1 - share) + channel(layer, at) * share).toString(16).padStart(2, "0")).join("")}`;
}

function parseRoles(block: string) {
  return Object.fromEntries(Array.from(block.matchAll(/--color-([\da-z-]+):\s*(#[\da-f]{6})/gi), (match) => [match[1], match[2]]));
}

test("hand-designed Default light and dark themes keep accessible text and icon pairs", () => {
  const lightBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1];
  const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(lightBlock);
  assert.ok(darkBlock);
  for (const [mode, roles] of [["light", parseRoles(lightBlock)], ["dark", parseRoles(darkBlock)]] as const) {
    for (const [background, foreground] of [
      ["primary", "on-primary"], ["primary-container", "on-primary-container"],
      ["secondary", "on-secondary"], ["secondary-container", "on-secondary-container"],
      ["tertiary", "on-tertiary"], ["tertiary-container", "on-tertiary-container"],
      ["error", "on-error"], ["error-container", "on-error-container"],
      ["background", "on-background"], ["surface", "on-surface"],
      ["surface-variant", "on-surface-variant"], ["inverse-surface", "inverse-on-surface"],
    ]) assert.ok(contrast(roles[background], roles[foreground]) >= 4.5, `${mode} ${background}/${foreground}`);
    const surfaces = ["background", "surface", "surface-variant", "surface-container-lowest", "surface-container-low", "surface-container", "surface-container-high", "surface-container-highest"];
    for (const surface of surfaces) {
      assert.ok(contrast(roles[surface], roles["on-surface"]) >= 4.5, `${mode} ${surface}/on-surface`);
      assert.ok(contrast(roles[surface], roles["on-surface-variant"]) >= 4.5, `${mode} ${surface}/on-surface-variant`);
      assert.ok(contrast(roles[surface], roles.outline) >= 3, `${mode} ${surface}/outline`);
    }
    // A pointer adds 8% of the text color. The highest step holds labels only, never a control.
    for (const surface of surfaces.slice(0, -1)) assert.ok(contrast(mix(roles[surface], roles["on-surface"], 0.08), roles["on-surface-variant"]) >= 4.5, `${mode} ${surface} with a pointer`);
  }
  const light = parseRoles(lightBlock);
  const dark = parseRoles(darkBlock);
  const tone = (hex: string) => 116 * Math.cbrt(luminance(hex)) - 16;
  const steps = ["surface-container-low", "surface-container", "surface-container-high", "surface-container-highest"];
  steps.slice(1).forEach((step, index) => {
    assert.ok(tone(light[steps[index]]) - tone(light[step]) >= 1.7, `light ${step} is a visible step darker`);
    assert.ok(tone(dark[step]) - tone(dark[steps[index]]) >= 2.5, `dark ${step} is a visible step lighter`);
  });
  assert.ok(contrast(light.secondary, "#292431") >= 4.5, "light lime logo foreground");
  assert.ok(contrast(light.secondary, "#46551A") >= 4.5, "light lime hero icon");
  assert.ok(contrast(light.secondary, "#5F702A") >= 4.5, "adjusted light lime About icon");
  assert.ok(contrast(dark.secondary, "#283815") >= 4.5, "dark lime logo foreground");
  assert.ok(contrast(dark.secondary, "#2B3D14") >= 4.5, "dark lime hero and About icons");
});

test("Default restores the historical hand-designed roles while generated seeds remain project-scoped", () => {
  const lightBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1];
  const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/)?.[1];
  const generated = createDynamicColorRecord("#006A60");
  assert.ok(lightBlock && darkBlock && generated);
  const staticThemes = { light: parseRoles(lightBlock), dark: parseRoles(darkBlock) };
  assert.equal(staticThemes.light.primary, "#6142AE");
  assert.equal(staticThemes.light.secondary, "#E3F29C");
  assert.equal(staticThemes.light.tertiary, "#865336");
  assert.equal(staticThemes.light.background, "#FAF8F3");
  assert.equal(staticThemes.light.surface, "#FFFDF9");
  assert.equal(staticThemes.dark.primary, "#CFB7FF");
  assert.equal(staticThemes.dark.secondary, "#CBE78D");
  assert.equal(staticThemes.dark.background, "#141318");
  assert.equal(staticThemes.dark.surface, "#211F27");
  assert.equal(staticThemes.light["surface-container"], "#F0EDE6");
  assert.equal(staticThemes.dark["surface-container"], "#2D2935");
  const projectMapping = css.slice(css.indexOf("/* A scoped project seed"));
  for (const theme of ["light", "dark"] as const) {
    for (const role of Object.keys(generated[theme])) {
      assert.ok(projectMapping.includes(`--color-${role}: var(--project-${theme}-${role})`), `${theme} ${role} should be project-scoped`);
    }
  }
});

test("platform-scoped schemes provide verified contrast across all four platforms in both modes", () => {
  const platformCss = readFileSync(new URL("../styles/platform-themes.css", import.meta.url), "utf8");
  for (const platform of ["leetcode", "codechef", "github", "geeksforgeeks"]) {
    const lightMatch = platformCss.match(new RegExp(`\\[data-platform-scheme="${platform}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`));
    const darkMatch = platformCss.match(new RegExp(`:root\\[data-theme="dark"\\] \\[data-platform-scheme="${platform}"\\]\\s*\\{([\\s\\S]*?)\\n\\}`));
    assert.ok(lightMatch, `Missing light block for ${platform}`);
    assert.ok(darkMatch, `Missing dark block for ${platform}`);

    const lightRoles = parseRoles(lightMatch[1]);
    const darkRoles = parseRoles(darkMatch[1]);

    for (const [mode, roles] of [["light", lightRoles], ["dark", darkRoles]] as const) {
      const bg = roles["surface-container-low"] || roles["surface-container"] || roles.surface;
      assert.ok(contrast(bg, roles["on-surface"]) >= 4.5, `${platform} ${mode} on-surface vs ${bg}`);
      assert.ok(contrast(bg, roles["on-surface-variant"]) >= 4.5, `${platform} ${mode} on-surface-variant vs ${bg}`);
      assert.ok(contrast(bg, roles.primary) >= 3.0, `${platform} ${mode} primary vs ${bg}`);
    }
  }

  // Verify GitHub heatmap tonal ramp is monotonically separated
  const darkMatch = platformCss.match(/:root\[data-theme="dark"\] \[data-platform-scheme="github"\]\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(darkMatch);
  const l1 = darkMatch.match(/--github-heatmap-level-1:\s*(#[\da-f]{6})/i)?.[1];
  const l2 = darkMatch.match(/--github-heatmap-level-2:\s*(#[\da-f]{6})/i)?.[1];
  const l3 = darkMatch.match(/--github-heatmap-level-3:\s*(#[\da-f]{6})/i)?.[1];
  const l4 = darkMatch.match(/--github-heatmap-level-4:\s*(#[\da-f]{6})/i)?.[1];
  assert.ok(l1 && l2 && l3 && l4);
  assert.ok(luminance(l1) < luminance(l2));
  assert.ok(luminance(l2) < luminance(l3));
  assert.ok(luminance(l3) < luminance(l4));
});
