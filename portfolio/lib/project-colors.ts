import { argbFromHex, Hct, hexFromArgb } from "@material/material-color-utilities";
import type { Project } from "@/content/types";

/**
 * The colors of a project's card and page, from one color of the project itself: its
 * `accentSeed`. Only the hue of that color counts. Tone and chroma are the same for every
 * project, so no card is louder than the next and all of them are equally easy to read.
 *
 * `npm run colors` writes them to styles/project-colors.css. The pages use that file, so none
 * of them loads Google's color library for it.
 */
type Role = readonly [tone: number, chroma: number, hueShift?: number];

const roles: Record<"light" | "dark", Record<string, Role>> = {
  light: {
    primary: [33, 48],
    "on-primary": [100, 0],
    "primary-container": [91, 22],
    "on-primary-container": [20, 28],
    // A third of the way to the opposite hue, as in Material's standard scheme.
    "tertiary-container": [90, 26, 60],
    "on-tertiary-container": [20, 20, 60],
    outline: [50, 26],
  },
  dark: {
    primary: [80, 42],
    "on-primary": [20, 24],
    "primary-container": [21, 21],
    "on-primary-container": [90, 18],
    "tertiary-container": [30, 24, 60],
    "on-tertiary-container": [90, 14, 60],
    outline: [60, 24],
  },
};

export function projectColors(seed: string, theme: "light" | "dark"): Record<string, string> {
  const { hue } = Hct.fromInt(argbFromHex(seed));
  return Object.fromEntries(Object.entries(roles[theme]).map(([role, [tone, chroma, shift = 0]]) =>
    [role, hexFromArgb(Hct.from((hue + shift) % 360, chroma, tone).toInt()).toUpperCase()]));
}

export function projectColorsCss(projects: readonly Pick<Project, "slug" | "accentSeed">[]) {
  const block = (selector: string, colors: Record<string, string>) =>
    `${selector} {\n${Object.entries(colors).map(([role, color]) => `  --color-${role}: ${color};`).join("\n")}\n}`;
  return `/* Made by \`npm run colors\` from the accentSeed of each project (content/projects.ts). Do not edit. */\n${projects.flatMap(({ slug, accentSeed }) => accentSeed ? [
    block(`[data-project-accent="${slug}"]`, projectColors(accentSeed, "light")),
    block(`:root[data-theme="dark"] [data-project-accent="${slug}"]`, projectColors(accentSeed, "dark")),
  ] : []).join("\n")}\n`;
}
