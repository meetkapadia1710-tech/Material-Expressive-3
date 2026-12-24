import type { SkillCategory, SkillItem } from "@/content/types";
import { shapeReach, type MaterialShapeName } from "@/lib/shapes/material-shapes";
import { getSkillDetail } from "@/lib/skill-projects";

/**
 * How a skill stands on the wall: its form, what that turns into, and its name: how large and how far
 * below the middle, in hundredths of the square, and how wide a line may get, in em (0: it is one word).
 */
export interface SkillLook { form: MaterialShapeName; change: MaterialShapeName; size: number; wide: number; y: number }
export interface GroupLook { form: MaterialShapeName; change: MaterialShapeName }

/** One form for each skill, so that all 35 are on the wall. A new skill gets a roomy one by itself. */
const forms: Record<string, MaterialShapeName> = {
  "C": "arch", "C++": "burst", "Java": "bun", "Python": "clover4", "JavaScript": "cookie12", "TypeScript": "cookie7", "Go": "square",
  "React": "flower", "Next.js": "circle", "Tailwind CSS": "slanted", "Framer Motion": "oval", "React Three Fiber": "cookie4",
  "Node.js": "clamShell", "Express": "arrow", "Django": "cookie6", "FastAPI": "verySunny", "REST": "semiCircle", "JWT": "softBoom", "Socket.IO": "clover8",
  "PostgreSQL": "cookie9", "MySQL": "puffyDiamond", "MongoDB": "cookie7", "Firebase": "sunny", "Prisma": "gem", "Drizzle": "puffy",
  "Gemini integration": "cookie4", "Groq integration": "cookie6", "Ollama integration": "ghostish", "RAG": "boom",
  "Git": "diamond", "GitHub Actions": "cookie12", "Vercel": "triangle", "Postman": "heart", "Jupyter": "circle", "Claude Code": "softBurst", "Blender": "sunny",
  "DSA": "fan", "OOP": "pill", "OS": "pixelCircle", "Networks": "cookie9", "DBMS": "bun", "Graphs": "pentagon", "Trees": "pixelTriangle", "Dynamic programming": "square",
  "Machine Learning": "cookie6", "Generative AI": "flower", "LangGraph": "clover8", "LangChain": "cookie12", "Concurrency / systems in Go": "cookie4",
};
const groupForms: readonly MaterialShapeName[] = ["cookie9", "clover8", "softBurst", "cookie6", "cookie12", "clover4", "cookie7", "sunny"];
const roomy: readonly MaterialShapeName[] = ["cookie9", "square", "cookie6", "circle", "cookie7", "cookie4", "cookie12", "arch"];
/** A form with waves or rays turns into a plain one, and the other way round. */
const lively: readonly MaterialShapeName[] = ["cookie9", "cookie7", "cookie12", "cookie6", "flower"];
const plain: readonly MaterialShapeName[] = ["square", "circle", "cookie4", "arch", "gem"];
const isPlain = new Set<MaterialShapeName>([...plain, "slanted", "semiCircle", "oval", "pill", "triangle", "arrow", "fan", "diamond", "clamShell", "pentagon", "ghostish", "bun", "heart", "clover4", "puffyDiamond", "pixelCircle", "pixelTriangle"]);

/** Advance widths of the display font at its weight on the wall, in em. */
const widths: readonly (readonly [string, number])[] = [["ijl.,:;'I|", 0.28], ["-(/)!f", 0.37], ["rt1", 0.42], ["sz ", 0.5], ["ckvxyFJLT237?", 0.57], ["CDAKUVXY&", 0.71], ["HNG", 0.77], ["OQw", 0.81], ["MmW", 0.95]];
const widthOf = (text: string) => [...text].reduce((sum, letter) => sum + (letter === " " ? 0.21 : widths.find(([letters]) => letters.includes(letter))?.[1] ?? 0.62), 0);

const LINE = 1.1;
/** Half of what a line needs above and below its middle: the letters, not the line. */
const HALF = 0.36;
/** The number of projects, and a level in small letters, in hundredths of the square. */
const COUNT = 15;
const SMALL = 11;
const LARGEST = 15.5;
const EDGE = 9;

type Box = readonly [width: number, top: number, bottom: number];
type Room = (x: number, y: number) => boolean;

const RAYS = 360;
const TURN = Math.PI * 2;
const rooms = new Map<MaterialShapeName, Room>();

/** Whether a point lies in the form, not closer than EDGE to its outline. */
function roomIn(name: MaterialShapeName): Room {
  const known = rooms.get(name);
  if (known) return known;
  const { center: [cx, cy], reach } = shapeReach(name, RAYS);
  const room: Room = (x, y) => Math.hypot(x - cx, y - cy) <= reach[Math.round((Math.atan2(x - cx, cy - y) / TURN + 1) * RAYS) % RAYS] - EDGE;
  rooms.set(name, room);
  return room;
}

/** Every way to break a name between its words, as a browser would for some width. */
function breaks(name: string) {
  const words = name.split(" ");
  const ways = new Map<string, string[]>();
  for (let from = 0; from < words.length; from += 1) for (let to = from + 1; to <= words.length; to += 1) {
    const limit = widthOf(words.slice(from, to).join(" "));
    const lines = words.reduce<string[]>((all, word) => {
      const longer = all.length ? `${all[all.length - 1]} ${word}` : word;
      return all.length && widthOf(longer) <= limit + 1e-6 ? [...all.slice(0, -1), longer] : [...all, word];
    }, []);
    ways.set(lines.join("\n"), lines);
  }
  return [...ways.values()];
}

/** The words of a tile as boxes around 0, for letters of this size. */
function boxes(lines: readonly string[], size: number, level: readonly string[], counted: boolean): Box[] {
  const rows: (readonly [width: number, height: number, half: number])[] = [
    ...lines.map((line) => [widthOf(line) * size, LINE * size, HALF * size] as const),
    ...level.map((line) => [widthOf(line) * SMALL * 0.95, 1.2 * SMALL, HALF * SMALL] as const),
    ...counted ? [[COUNT * 1.8, COUNT, COUNT * 0.36] as const] : [],
  ];
  const height = rows.reduce((sum, row) => sum + row[1], 0);
  let top = -height / 2;
  return rows.map(([width, high, half]) => {
    const middle = top + high / 2;
    top += high;
    return [width, middle - half, middle + half] as const;
  });
}

type Fit = Pick<SkillLook, "size" | "wide" | "y">;

/** The largest letters whose lines all lie in all of these forms, and where they stand for that. */
function fit({ name, level }: SkillItem, counted: boolean, all: readonly Room[]): Fit {
  const levelLines = level ? breaks(level).reduce((best, lines) => Math.max(...lines.map(widthOf)) < 7 && lines.length <= best.length ? lines : best, level.split(" ")) : [];
  const inside = (words: readonly Box[], y: number) => words.every(([width, top, bottom]) => [-width / 2, width / 2].every((side) => [top, bottom].every((edge) => all.every((room) => room(50 + side, 50 + y + edge)))));
  let best: Fit & { score: number } = { size: 0, wide: 0, y: 0, score: -Infinity };
  for (const lines of breaks(name)) for (let y = -8; y <= 18; y += 1) {
    let [low, high] = [0, LARGEST];
    for (let step = 0; step < 9; step += 1) {
      const middle = step ? (low + high) / 2 : high;
      if (inside(boxes(lines, middle, levelLines, counted), y)) low = middle; else high = middle;
      if (low === high) break;
    }
    // In the middle and in few lines, unless that costs more than a little of the size.
    const score = low - Math.abs(y) * 0.2 - lines.length * 0.4;
    if (score > best.score) best = { size: low, wide: name.includes(" ") ? Math.max(...lines.map(widthOf)) * 1.05 + 0.1 : 0, y, score };
  }
  const round = (value: number) => Math.round(value * 10) / 10;
  return { size: round(best.size), wide: round(best.wide), y: best.y };
}

interface Looks { skills: Record<string, SkillLook>; groups: Record<string, GroupLook> }
const done = new WeakMap<readonly SkillCategory[], Looks>();

/** Runs on the server only, and once: nobody's browser has to work this out. */
export function skillLooks(categories: readonly SkillCategory[]): Looks {
  const known = done.get(categories);
  if (known) return known;
  let index = 0;
  const skills: Looks["skills"] = {};
  const groups: Looks["groups"] = {};
  categories.forEach((category, place) => {
    const form = groupForms[place % groupForms.length];
    groups[category.id] = { form, change: form === "clover4" ? "cookie4" : "circle" };
    for (const item of category.items) {
      const name = item.name.trim();
      if (!name) continue;
      const form = forms[name] ?? roomy[index % roomy.length];
      const others = isPlain.has(form) ? lively : plain;
      const counted = Boolean(getSkillDetail(name)?.projects.length);
      const own = fit({ ...item, name }, counted, [roomIn(form)]);
      // The words stay inside while the form changes.
      const change = others.map((_, turn) => others[(index + turn) % others.length])
        .map((other) => ({ other, look: fit({ ...item, name }, counted, [roomIn(form), roomIn(other)]) }))
        .reduce((best, next) => next.look.size > best.look.size * 1.04 ? next : best);
      skills[name] = { form, change: change.other, ...(counted ? change.look : own) };
      index += 1;
    }
  });
  done.set(categories, { skills, groups });
  return { skills, groups };
}
