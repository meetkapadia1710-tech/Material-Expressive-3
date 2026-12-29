import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { GitHubYear } from "../components/achievements/github-year";
import type { GitHubCalendarData } from "../lib/github-calendar";
import { crowding, largestInRow, monthsOf, ROW, TONES } from "../lib/github-year";
import { colorRules, colorsIn, contrast, palettes } from "./palettes";

const DAY_MS = 86_400_000;
/** 53 weeks up to a Wednesday, with this many contributions a day. */
function year(countOf: (date: string) => number, last = "2026-12-30"): GitHubCalendarData["weeks"] {
  const end = Date.parse(last);
  const weeks: GitHubCalendarData["weeks"] = [];
  for (let time = end - (52 * 7 + new Date(end).getUTCDay()) * DAY_MS; time <= end; time += DAY_MS) {
    const date = new Date(time).toISOString().slice(0, 10);
    const count = countOf(date);
    if (!new Date(time).getUTCDay()) weeks.push([]);
    weeks.at(-1)!.push({ id: date, date, count, level: Math.min(4, count) as 0 | 1 | 2 | 3 | 4 });
  }
  return weeks;
}

const inMonth = (counts: Record<string, number>) => (date: string) => date.endsWith("-10") ? counts[date.slice(5, 7)] ?? 0 : 0;

test("the months of a year add up to all of its contributions, and their areas are in proportion", () => {
  const months = monthsOf(year(inMonth({ "06": 100, "07": 400, "12": 25 })));
  assert.equal(months.length, 12);
  assert.deepEqual([months[0].id, months[11].id], ["2026-01", "2026-12"], "the last days of the December before are left out while they are empty");
  assert.equal(months.reduce((sum, { count }) => sum + count, 0), 525);
  const [june, july, december] = ["06", "07", "12"].map((month) => months.find(({ id }) => id === `2026-${month}`)!);
  assert.deepEqual([june.share, july.share, december.share], [0.5, 1, 0.25]);
  assert.deepEqual([july.name, july.label], ["July 2026", "Jul"]);
  // Twelve different forms, and never the same color twice in a row.
  assert.equal(new Set(months.map(({ form }) => form)).size, 12);
  months.slice(1).forEach(({ tone }, index) => assert.notEqual(tone, months[index].tone));

  const longer = monthsOf(year(() => 1));
  assert.deepEqual([longer.length, longer[0].id], [13, "2025-12"], "days with contributions are never left out");
  assert.equal(longer.reduce((sum, { count }) => sum + count, 0), year(() => 1).flat().length);
});

test("all months fit in one row, whatever the year was like", () => {
  const years = [inMonth({}), inMonth({ "07": 300 }), inMonth({ "06": 249, "07": 293, "12": 129, "03": 4 }), () => 1, () => 12, inMonth(Object.fromEntries([..."123456789"].map((month) => [`0${month}`, 5])))];
  for (const countOf of years) {
    const months = monthsOf(year(countOf));
    const largest = largestInRow(months);
    const width = months.reduce((sum, { count, share }) => sum + (count ? Math.max(ROW.least, share * largest) : ROW.empty), ROW.gap * (months.length - 1));
    assert.ok(width <= 100 && largest <= ROW.largest && largest >= ROW.least, `${width} ${largest}`);
    // As large as possible: a little more would not fit.
    assert.ok(largest === ROW.largest || width > 99, `${width}`);
    assert.ok(crowding(months) > 0.5 && crowding(months) <= 1);
  }
});

test("the year can be read without its forms and its dots", () => {
  const weeks = year(inMonth({ "01": 1, "06": 1249, "07": 293 }));
  const data = { totalContributions: 1543, currentStreak: 1, longestStreak: 2, maxDay: { date: "2026-06-10", count: 1249 }, weeks, monthLabels: [{ month: "Jan", weekIndex: 0 }, { month: "Jun", weekIndex: 22 }, { month: "Dec", weekIndex: 51 }] };
  const html = renderToStaticMarkup(<GitHubYear data={data} />).replace(/<!--.*?-->/g, "");
  assert.match(html, /<dl[^>]*><dt>contributions in the last year<\/dt><dd>1,543<\/dd><\/dl>/i);
  assert.match(html, /<dt>longest streak<\/dt><dd>2 days<\/dd>.*<dt>current streak<\/dt><dd>1 day<\/dd>.*<dt>most in one day, Jun 10<\/dt><dd>1,249<\/dd>/);
  const months = [...html.matchAll(/<li class="month"([^>]*)>(.*?)<\/li>/g)];
  assert.equal(months.length, 12);
  assert.match(months[0][2], /<span class="sr-only">January 2026: 1 contribution<\/span>/);
  assert.match(months[1][2], /<span class="sr-only">February 2026: no contributions<\/span>/);
  assert.match(months[5][2], /<span class="sr-only">June 2026: 1249 contributions<\/span>/);
  // Without contributions there is a dot, not a form.
  assert.deepEqual(months.map(([, attributes, inside]) => [attributes.includes("data-empty"), inside.includes("<svg")]), months.map((_, index) => [0, 5, 6].includes(index) ? [false, true] : [true, false]));
  // All that is drawn is hidden from screen readers.
  assert.ok(months.every(([, , inside]) => !/<(?:svg|b)(?![^>]*aria-hidden="true")/.test(inside)));

  // The days are drawn when they come near. Their place is there from the start, in two halves.
  assert.deepEqual([...html.matchAll(/<svg viewBox="0 0 (\d+) 119"><\/svg>/g)].map(([, width]) => Number(width) / 20), [27, 26]);
  assert.match(html, /role="region" aria-label="[^"]+" data-stage="far"|data-stage="far"[^>]*role="region"/);
  // Two weeks of December have no room for its name.
  assert.deepEqual([...html.matchAll(/<span style="left:[^"]+">(\w+)<\/span>/g)].map(([, month]) => month), ["Jan", "Jun"]);
  assert.match(html, /data-seen="false"/);
  assert.doesNotMatch(renderToStaticMarkup(<GitHubYear data={data} late />), /data-seen/, "what comes late does not wait to be seen");
});

test("the numbers of the year can be read in every palette", () => {
  const rules = colorRules("components/achievements/github-year.module.css");
  for (const look of palettes) {
    const { "--field": field, "--on-field": onField, "--lead": lead } = colorsIn(rules.filter(({ selector }) => selector.includes(".year")), look);
    const name = `${look.theme} ${look.palette} ${field}`;
    assert.ok(contrast(field, onField) >= 7, `the words, ${name}`);
    assert.ok(contrast(field, lead) >= 4.5, `the total, ${name} ${lead}`);
    for (let tone = 0; tone < TONES; tone += 1) {
      const { "--form": form, "--on-form": onForm } = colorsIn(rules.filter(({ selector }) => selector.includes(`[data-tone="${tone}"]`)), look);
      assert.ok(contrast(form, onForm) >= 4.5, `the number of a month, ${name}, tone ${tone} ${form} ${onForm}`);
      assert.ok(contrast(form, field) >= 1.2, `a month on the panel, ${name}, tone ${tone} ${form}`);
    }
  }
});
