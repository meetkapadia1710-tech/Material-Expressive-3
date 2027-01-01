/*
 * Writes components/icon-paths.ts: Google's Material Symbols, rounded, weight 600,
 * made for 24px. Only needed when an icon is added or changed:
 *
 *   node scripts/material-symbols.mjs
 *
 * Icons: Apache License 2.0, https://github.com/google/material-design-icons
 */
import { writeFileSync } from "node:fs";

const WEIGHT = 600;

/** Our name and Google's (fonts.google.com/icons). `true`: the filled form is used too, `"only"`: just that one. */
const SYMBOLS = {
  "alert": ["error", false],
  "arrow-right": ["arrow_forward", false],
  "arrow-up-right": ["arrow_outward", false],
  "book": ["menu_book", true],
  "brain": ["neurology", true],
  "briefcase": ["work", true],
  "calendar": ["calendar_month", true],
  "camera": ["photo_camera", true],
  "card": ["badge", true],
  "chart": ["bar_chart", true],
  "chat": ["chat_bubble", true],
  "check": ["check", false],
  "chevron-down": ["keyboard_arrow_down", false],
  "clock": ["schedule", true],
  "close": ["close", false],
  "code": ["code", false],
  "coffee": ["local_cafe", false],
  "copy": ["content_copy", false],
  "cpu": ["memory", true],
  "database": ["database", true],
  "download": ["download", true],
  "expand": ["open_in_full", false],
  "file": ["description", true],
  "filter": ["filter_list", true],
  "flask": ["science", true],
  "gift": ["redeem", true],
  "graph": ["account_tree", true],
  "haptic": ["vibration", false],
  "home": ["home", true],
  "image": ["image", true],
  "key": ["key", true],
  "keyboard": ["keyboard", false],
  "layers": ["layers", true],
  "lightbulb": ["lightbulb", true],
  "link": ["link", false],
  "mail": ["mail", true],
  "map": ["location_on", true],
  "menu": ["menu", false],
  "menu-open": ["menu_open", false],
  "monitor": ["desktop_windows", true],
  "moon": ["dark_mode", true],
  "more": ["more_horiz", false],
  "palette": ["palette", true],
  "pause": ["pause", "only"],
  "people": ["groups", true],
  "phone": ["smartphone", true],
  "play": ["play_arrow", "only"],
  "print": ["print", false],
  "refresh": ["refresh", false],
  "rocket": ["rocket_launch", true],
  "school": ["school", true],
  "search": ["search", false],
  "send": ["send", true],
  "share": ["share", false],
  "shield": ["verified_user", true],
  "spark": ["auto_awesome", true],
  "sun": ["light_mode", true],
  "terminal": ["terminal", false],
  "turn": ["360", false],
  "trophy": ["trophy", true],
  "user": ["person", true],
  "volume": ["volume_up", false],
  "volume-x": ["volume_off", false],
  "zap": ["bolt", true],
};

const COUNT = { M: 2, L: 2, H: 1, V: 1, Q: 4, T: 2, Z: 0 };

/** Every point as an absolute one. The icons consist of lines and quadratic curves. */
function read(path) {
  const segments = [];
  let [x, y, startX, startY] = [0, 0, 0, 0];
  let control = null;
  for (const [, letter, numbers] of path.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const values = (numbers.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const command = letter.toUpperCase();
    if (!(command in COUNT)) throw new Error(`Not handled: ${letter}`);
    if (command === "Z") { segments.push({ type: "Z" }); [x, y, control] = [startX, startY, null]; continue; }
    const relative = letter !== command;
    for (let index = 0; index < values.length; index += COUNT[command]) {
      const part = values.slice(index, index + COUNT[command]);
      const points = command === "H" ? [part[0] + (relative ? x : 0), y]
        : command === "V" ? [x, part[0] + (relative ? y : 0)]
        : part.map((value, at) => value + (relative ? (at % 2 ? y : x) : 0));
      if (command === "T") points.unshift(...control ? [2 * x - control[0], 2 * y - control[1]] : [x, y]);
      const type = command === "M" && !index ? "M" : command === "Q" || command === "T" ? "Q" : "L";
      segments.push({ type, points });
      [x, y] = points.slice(-2);
      control = type === "Q" ? points.slice(0, 2) : null;
      if (type === "M") [startX, startY] = [x, y];
    }
  }
  return segments;
}

/** The same outline in whole units, 1/40 of a pixel at 24px. Absolute points are rounded, so nothing adds up. */
export function shorten(path) {
  let result = "";
  let last = "";
  let [x, y, startX, startY] = [0, 0, 0, 0];
  let control = null;
  const text = (letter, values) => values.reduce((line, value, index) => line + (value < 0 || (!index && line) ? "" : " ") + value, letter === last ? "" : letter);
  const write = (letter, values, from) => {
    const [absolute, relative] = [text(letter, values), text(letter.toLowerCase(), values.map((value, index) => value - from[index % from.length]))];
    result += relative.length <= absolute.length ? relative : absolute;
    last = relative.length <= absolute.length ? letter.toLowerCase() : letter;
  };
  for (const { type, points } of read(path)) {
    if (type === "Z") { result += "z"; [last, x, y, control] = ["z", startX, startY, null]; continue; }
    const rounded = points.map(Math.round);
    const [toX, toY] = rounded.slice(-2);
    if (type === "M") { write("M", rounded, [x, y]); [startX, startY] = [toX, toY]; }
    else if (type === "L" && toX === x && toY === y) continue;
    else if (type === "L" && toY === y) write("H", [toX], [x]);
    else if (type === "L" && toX === x) write("V", [toY], [y]);
    else if (type === "L") write("L", rounded, [x, y]);
    else {
      // A curve that goes on smoothly needs no control point of its own.
      const smooth = control && [2 * x - control[0], 2 * y - control[1]];
      if (smooth && Math.hypot(smooth[0] - points[0], smooth[1] - points[1]) <= 1.5) { write("T", [toX, toY], [x, y]); control = smooth; }
      else { write("Q", rounded, [x, y]); control = rounded.slice(0, 2); }
    }
    if (type !== "Q") control = null;
    [x, y] = [toX, toY];
  }
  return result;
}

async function outline(symbol, filled) {
  const response = await fetch(`https://fonts.gstatic.com/s/i/short-term/release/materialsymbolsrounded/${symbol}/wght${WEIGHT}${filled ? "fill1" : ""}/24px.svg`);
  if (!response.ok) throw new Error(`${symbol}: ${response.status}`);
  const [, path] = (await response.text()).match(/viewBox="0 -960 960 960"[^>]*><path d="([^"]+)"\/>/);
  return shorten(path);
}

const lines = await Promise.all(Object.entries(SYMBOLS).map(async ([name, [symbol, fills]]) => {
  const plain = await outline(symbol, fills === "only");
  const filled = fills ? await outline(symbol, true) : plain;
  return `  ${JSON.stringify(name)}: ${JSON.stringify(filled === plain ? [plain] : [plain, filled])},`;
}));

writeFileSync(new URL("../components/icon-paths.ts", import.meta.url), `/* Made by scripts/material-symbols.mjs. Material Symbols Rounded, weight ${WEIGHT}, by Google (Apache License 2.0). */

/** Each icon, and its filled form where that is another one and the site shows it. */
export const symbolPaths = {
${lines.join("\n")}
} satisfies Record<string, [plain: string, filled?: string]>;
`);
