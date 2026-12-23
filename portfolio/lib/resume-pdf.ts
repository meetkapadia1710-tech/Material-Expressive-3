import type { Resume, ResumeEntry, ResumeSection } from "@/lib/resume";

/* A small PDF writer for one kind of page: black text on white A4, in the Helvetica that every
   PDF reader has. The text stays text, so it can be searched, copied and read by a machine.
   It is loaded only when somebody asks for the file. */

const PAGE = { width: 595.28, height: 841.89, margin: 48 };
const WIDTH = PAGE.width - 2 * PAGE.margin;
const SIZE = { name: 22, section: 10, title: 10.5, body: 9.5, small: 9 };
const LEADING = 1.38;
const LABEL_COLUMN = 92;

/** Widths of the characters from space to ~, in thousandths of the size (Adobe's metrics). */
const REGULAR = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
/** Characters outside ASCII that the resume uses: their byte in WinAnsi, and both widths. */
const SPECIAL: Record<string, [byte: number, regular: number, bold: number]> = {
  "–": [0x96, 556, 556], "—": [0x97, 1000, 1000], "•": [0x95, 350, 350], "·": [0xb7, 278, 278],
  "‘": [0x91, 222, 278], "’": [0x92, 222, 278], "“": [0x93, 333, 500], "”": [0x94, 333, 500], "…": [0x85, 1000, 1000],
};

type Run = { text: string; bold?: boolean; href?: string };
type Line = { runs: Run[]; end?: Run; size: number; indent: number; height: number; bullet?: boolean; rule?: boolean };

const isAscii = (character: string) => character >= " " && character <= "~";
/** True when the built-in fonts can show every character. */
export const canWrite = (text: string) => [...text].every((character) => isAscii(character) || character in SPECIAL);

function measure(text: string, size: number, bold = false) {
  let total = 0;
  for (const character of text) {
    total += isAscii(character) ? (bold ? BOLD : REGULAR)[character.charCodeAt(0) - 32] : SPECIAL[character]?.[bold ? 2 : 1] ?? 556;
  }
  return total * size / 1000;
}

function encode(text: string) {
  return [...text].map((character) => {
    if (character === "(" || character === ")" || character === "\\") return `\\${character}`;
    return isAscii(character) ? character : String.fromCharCode(SPECIAL[character]?.[0] ?? 0x3f);
  }).join("");
}

/** Breaks runs into lines that fit beside the indent, only between words. */
function wrap(runs: Run[], { size = SIZE.body, indent = 0, bullet = false } = {}): Line[] {
  const width = WIDTH - indent;
  const lines: Line[] = [];
  let line: Run[] = [];
  let used = 0;
  const flush = () => {
    if (line.length) lines.push({ runs: line, size, indent, height: size * LEADING, bullet: bullet && !lines.length });
    line = [];
    used = 0;
  };
  for (const run of runs) {
    for (const word of run.text.split(/(?<= )/)) {
      const length = measure(word, size, run.bold);
      if (used && used + measure(word.trimEnd(), size, run.bold) > width) flush();
      const last = line.at(-1);
      if (last && last.bold === run.bold && last.href === run.href) last.text += word;
      else line.push({ ...run, text: word });
      used += length;
    }
  }
  flush();
  return lines;
}

const space = (height: number): Line => ({ runs: [], size: 0, indent: 0, height });

function entryLines({ title, detail, subtitle, highlight, text, points = [], tools = [], links = [] }: ResumeEntry): Line[] {
  const heading: Line = { runs: [{ text: title, bold: true }], end: detail ? { text: detail } : undefined, size: SIZE.title, indent: 0, height: SIZE.title * LEADING };
  return [
    heading,
    ...subtitle ? wrap([{ text: highlight ? `${subtitle} · ` : subtitle }, ...highlight ? [{ text: highlight, bold: true }] : []]) : [],
    ...text ? wrap([{ text }]) : [],
    ...points.flatMap((point) => wrap([{ text: point }], { indent: 11, bullet: true })),
    ...tools.length ? wrap([{ text: tools.join(", ") }], { size: SIZE.small }) : [],
    ...links.flatMap(({ label, url }) => wrap([{ text: `${label}: ` }, { text: url, href: url }], { size: SIZE.small })),
    space(6),
  ];
}

/** Groups of lines that stay on one page. A title always has its first entry below it. */
function sectionBlocks({ title, entries = [], facts = [] }: ResumeSection): Line[][] {
  const heading: Line[] = [
    space(5),
    { runs: [{ text: title.toUpperCase(), bold: true }], size: SIZE.section, indent: 0, height: SIZE.section * 1.9, rule: true },
  ];
  // A label has no height of its own: its value is the next line, beside it.
  const rows = facts.flatMap(({ label, value }): Line[] => [
    { runs: [{ text: label, bold: true }], size: SIZE.body, indent: 0, height: 0 },
    ...wrap([{ text: value }], { indent: LABEL_COLUMN }),
  ]);
  const blocks = entries.map(entryLines);
  if (rows.length) blocks.push([...rows, space(6)]);
  return blocks.map((block, index) => index ? block : [...heading, ...block]);
}

export function resumePdf(resume: Resume): Uint8Array<ArrayBuffer> {
  const contacts: Run[] = [{ text: resume.location }, ...resume.contacts.flatMap(({ text, href }) => [{ text: "  ·  " }, { text, href }])];
  const blocks: Line[][] = [
    [
      { runs: [{ text: resume.name, bold: true }], size: SIZE.name, indent: 0, height: SIZE.name * 1.25 },
      ...wrap([{ text: resume.headline }], { size: SIZE.title }),
      space(2),
      ...wrap(contacts, { size: SIZE.small }),
    ],
    ...resume.sections.flatMap(sectionBlocks),
  ];

  const pages: { content: string[]; links: string[] }[] = [];
  let y = 0;
  for (const block of blocks) {
    const height = block.reduce((total, line) => total + line.height, 0);
    if (!pages.length || y - height < PAGE.margin) {
      pages.push({ content: [], links: [] });
      y = PAGE.height - PAGE.margin;
    }
    const page = pages[pages.length - 1];
    const write = ({ text, bold, href }: Run, x: number, baseline: number, size: number) => {
      page.content.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${x.toFixed(2)} ${baseline.toFixed(2)} Td (${encode(text)}) Tj ET`);
      const end = x + measure(text, size, bold);
      if (href) page.links.push(`<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${x.toFixed(2)} ${(baseline - 3).toFixed(2)} ${end.toFixed(2)} ${(baseline + size).toFixed(2)}] /A << /S /URI /URI (${encode(href)}) >> >>`);
      return end;
    };
    for (const { runs, end, size, indent, height: lineHeight, bullet, rule } of block) {
      const baseline = y - size * 1.05;
      let x = PAGE.margin + indent;
      if (bullet) write({ text: "•" }, PAGE.margin + 2, baseline, size);
      for (const run of runs) x = write(run, x, baseline, size);
      if (end) write(end, PAGE.width - PAGE.margin - measure(end.text, SIZE.small, end.bold), baseline, SIZE.small);
      if (rule) page.content.push(`0.6 w ${PAGE.margin} ${(baseline - 4).toFixed(2)} m ${(PAGE.width - PAGE.margin).toFixed(2)} ${(baseline - 4).toFixed(2)} l S`);
      y -= lineHeight;
    }
  }

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> >>",
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, index) => `${6 + index * 2} 0 R`).join(" ")}] >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Title (${encode(`${resume.name} - Resume`)}) /Author (${encode(resume.name)}) >>`,
    ...pages.flatMap(({ content, links }, index) => {
      const stream = content.join("\n");
      return [
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7 + index * 2} 0 R /Annots [${links.join(" ")}] >>`,
        `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
      ];
    }),
  ];
  let file = "%PDF-1.4\n";
  const offsets = objects.map((object, index) => {
    const offset = file.length;
    file += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const start = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  // Every character is one byte here, so positions in the string are positions in the file.
  return Uint8Array.from(file, (character) => character.charCodeAt(0));
}
