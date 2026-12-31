import { readFileSync } from "node:fs";
import postcss, { type Rule } from "postcss";
import { createDynamicColorRecord } from "../lib/dynamic-colors";

const read = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const themes = read("styles/themes.css");
const roles = (start: string) => Object.fromEntries([...themes.split(start)[1].split("}")[0].matchAll(/--color-([\w-]+): (#\w{6});/g)].map(([, role, hex]) => [role, hex]));

/** The site's own palette and some that a visitor can make, each in both themes. */
export const palettes: { theme: "light" | "dark"; palette: "default" | "seed"; colors: Record<string, string> }[] = [
  { theme: "light", palette: "default", colors: roles("\n:root {") },
  { theme: "dark", palette: "default", colors: { ...roles("\n:root {"), ...roles('\n:root[data-theme="dark"] {') } },
  ...["#006A60", "#B3261E", "#6750A4", "#FFD600", "#111111", "#00C853", "#F5F5F5", "#FF4081"].flatMap((seed) => {
    const record = createDynamicColorRecord(seed)!;
    return (["light", "dark"] as const).map((theme) => ({ theme, palette: "seed" as const, colors: record[theme] as Record<string, string> }));
  }),
];

const parts = (hex: string) => hex.slice(1).match(/.{2}/g)!.map((value) => parseInt(value, 16));

export function contrast(...colors: string[]) {
  const [light, dark] = colors.map((hex) => parts(hex).map((value) => value / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    .map(([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue).sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** The custom properties a style sheet sets with colors in them, and for which roots and elements. */
export function colorRules(file: string) {
  const rules: { selector: string; colors: Record<string, string> }[] = [];
  postcss.parse(read(file)).walkRules((rule) => {
    const colors = Object.fromEntries((rule.nodes ?? []).flatMap((node) => node.type === "decl" && node.prop.startsWith("--") && node.value.includes("var(--color-") ? [[node.prop, node.value]] : []));
    if (Object.keys(colors).length) for (const root of (rule.parent as Rule).selectors ?? [""]) rules.push({ selector: `${root} ${rule.selector}`.trim(), colors });
  });
  return rules;
}

/** What these rules come to in one palette: hex values, also for a mix of two colors. */
export function colorsIn(rules: ReturnType<typeof colorRules>, { theme, palette, colors }: (typeof palettes)[number]) {
  const applies = (root: string) =>
    (!/(?<!:not\(\[)data-theme="dark"/.test(root) || theme === "dark") && (!root.includes(':not([data-theme="dark"])') || theme !== "dark") && (!root.includes('data-color-palette="seed"') || palette === "seed");
  const hex = (value: string): string => {
    const [, one, share, other] = value.match(/^color-mix\(in srgb, (.+?) (\d+)%, (.+)\)$/) ?? [];
    if (!share) {
      const [, name] = value.match(/^var\(--([\w-]+)\)$/)!;
      return name.startsWith("color-") ? colors[name.slice(6)] : hex(all[`--${name}`]);
    }
    const [a, b] = [parts(hex(one)), parts(hex(other))];
    return `#${a.map((part, index) => Math.round(part * Number(share) / 100 + b[index] * (1 - Number(share) / 100)).toString(16).padStart(2, "0")).join("")}`;
  };
  const all: Record<string, string> = Object.assign({}, ...rules.filter(({ selector }) => applies(selector)).map((rule) => rule.colors));
  return Object.fromEntries(Object.entries(all).map(([name, value]) => [name, hex(value)]));
}
