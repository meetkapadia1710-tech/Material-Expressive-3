import "./css-modules";
import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AchievementsPage } from "../components/achievements/achievements-page";
import { GitHubHeatmap } from "../components/achievements/github-heatmap";
import { ringSegments } from "../components/achievements/leetcode-widget";
import { achievementsData, getAchievementsContent, type AchievementsData } from "../lib/achievements";
import { buildGFGProfileStats } from "../lib/geeksforgeeks";
import { getCodeChefStats } from "../lib/codechef";
import { buildLeetCodeStats } from "../lib/leetcode";
import { stampCodingStatsBundle, type CodingStatsBundle } from "../lib/coding-stats";
import { achievementsPageCopy as copy, codingProfiles, experience, hackathons, problemSolvingTopics } from "../content/achievements";
import { links } from "../content/links";

const sampleCodingStats: CodingStatsBundle = stampCodingStatsBundle({
  leetcode: buildLeetCodeStats({
    username: "Code-Hacker_17",
    easy: 372,
    medium: 340,
    hard: 56,
    recent: [
      { title: "Minimum Cost to Acquire Required Items", titleSlug: "minimum-cost-to-acquire-required-items", timestamp: "1794390953" },
    ],
    fetchedAt: "2026-11-11T10:00:00.000Z",
    source: "live",
  }),
  geeksforgeeks: buildGFGProfileStats({
    username: "meetkapa9w1y",
    score: 327,
    problemsSolved: 111,
    instituteRank: 304,
    fetchedAt: "2026-11-11T10:00:00.000Z",
    source: "live",
  }),
  codechef: getCodeChefStats(),
  fetchedAt: "2026-11-11T10:00:00.000Z",
});

const empty: AchievementsData = { experience: [], hackathons: [], certifications: [], codingProfiles: [], topics: [], links: {} };
const render = (data: AchievementsData = achievementsData, codingStats?: CodingStatsBundle | null) =>
  renderToStaticMarkup(<AchievementsPage data={data} codingStats={codingStats} />);

test("all requested achievement sections render from the supplied content", () => {
  const content = getAchievementsContent(achievementsData, sampleCodingStats);
  assert.equal(content.experience.length, 1);
  assert.equal(content.hackathons.length, 2);
  assert.equal(content.certifications.length, 4);
  assert.equal(content.profiles.length, 3);
  const html = render(achievementsData, sampleCodingStats);
  const sections = [...html.matchAll(/<section[^>]*id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(sections, ["achievement-coding", "achievement-experience", "achievement-hackathons", "achievement-certifications"]);
  assert.ok(!html.includes("Adobe") && !html.includes("Round 2") && !html.includes("Codolio"));
  assert.ok(html.includes("GeeksforGeeks"));
  assert.ok(!html.includes("null") && !html.includes("undefined"));
});

test("unverified or review-only achievements never render, including in otherwise empty sections", () => {
  const unverified = { ...hackathons[0], title: "Hidden unverified entry", verification: "unverified", visibility: "public" } as const;
  const reviewOnly = { ...hackathons[0], title: "Hidden review entry", verification: "provided", visibility: "review" } as const;
  const html = render({ ...empty, experience: [unverified], hackathons: [unverified, reviewOnly], certifications: [reviewOnly] });
  assert.ok(html.includes(copy.empty.title));
  assert.ok(!html.includes("Hidden unverified entry") && !html.includes("Hidden review entry"));
  assert.ok(!html.includes("<section"));
});

test("unverified profile records and profiles with unverified associated links are hidden", () => {
  const html = render({ ...empty, links, codingProfiles: [
    { ...codingProfiles[0], verification: "unverified" },
    { ...codingProfiles[1], visibility: "review" },
    { ...codingProfiles[2], linkId: "codolio" },
  ] });
  assert.ok(html.includes(copy.empty.title));
  for (const label of ["LeetCode", "CodeChef", "GeeksforGeeks", "768", "1462"]) assert.ok(!html.includes(label));
});

test("coding links and single-source statistics keep cards and widgets in sync with null metrics omitted", () => {
  const html = render(achievementsData, sampleCodingStats);
  const cleanHtml = html.replace(/<!--.*?-->/g, "");
  for (const id of ["leetcode", "codechef", "geeksforgeeks"] as const) assert.ok(html.includes(`href="${links[id].href}"`));
  assert.ok(cleanHtml.includes("768 problems solved: 372 easy, 340 medium and 56 hard"));
  assert.ok(cleanHtml.includes("1462") && cleanHtml.includes("Checked by hand on") && cleanHtml.includes("Not refreshed automatically"));
  assert.ok(cleanHtml.includes("111") && cleanHtml.includes("327") && !cleanHtml.includes("111+"));

  // A platform card is one link with nothing to press inside it, and its first number leads.
  const cards = [...cleanHtml.matchAll(/<a[^>]*data-platform-scheme="(\w+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(cards.map(([, id, card]) => [id, card.match(/<dd>(\d+)<\/dd>/)?.[1]]), [["leetcode", "768"], ["codechef", "1462"], ["geeksforgeeks", "111"]]);
  for (const [, , card] of cards) assert.ok(!/<(a|button)\b/.test(card));

  // Without statistics there is no number and no LeetCode panel.
  const emptyStats = stampCodingStatsBundle({ leetcode: null, geeksforgeeks: null, codechef: null, fetchedAt: "2026-11-11T10:00:00.000Z" });
  const emptyHtml = render(achievementsData, emptyStats).replace(/<!--.*?-->/g, "");
  assert.ok(!emptyHtml.includes("<dd>") && !emptyHtml.includes("data-leetcode") && !emptyHtml.includes("768"));

  // Test-only edited synthetic counts demonstrate data-driven rendering when codingStats is omitted
  const edited = render({ ...empty, links, codingProfiles: [{ ...codingProfiles[0], problemsSolved: 123, problemsQualifier: "+" }] });
  assert.ok(edited.replace(/<!--.*?-->/g, "").includes("123+"));
  assert.ok(!edited.includes("768"));
  const zeros = render({ ...empty, links, codingProfiles: [{ ...codingProfiles[0], problemsSolved: 0, problemsQualifier: null, rating: 0 }] });
  assert.equal((zeros.match(/<dd[^>]*>0<\/dd>/g) ?? []).length, 2);
});

test("topics-only, profiles-only and fully empty content omit empty sections gracefully", () => {
  const topicsOnly = render({ ...empty, topics: ["CPU scheduling", "  "] });
  assert.ok(topicsOnly.includes(copy.codingTitle) && topicsOnly.includes("CPU scheduling"));
  assert.ok(!topicsOnly.includes("data-platform-scheme"));
  assert.equal((topicsOnly.match(/<section\b/g) ?? []).length, 1);
  const profilesOnly = render({ ...empty, links, codingProfiles: [codingProfiles[0]] });
  assert.ok(!profilesOnly.includes(copy.topicsTitle));
  const fullyEmpty = render(empty);
  assert.ok(fullyEmpty.includes(copy.empty.title) && !fullyEmpty.includes("<section"));
});

test("the requested topic list is preserved without adding claims of mastery", () => {
  assert.deepEqual(problemSolvingTopics, ["Arrays and strings", "Sliding window", "Trees/BST/AVL/red-black", "Heaps", "BFS/DFS", "Topological sort", "DP", "Greedy", "Binary search", "String matching", "CPU scheduling", "Subnetting"]);
  const html = render(achievementsData, sampleCodingStats);
  for (const topic of problemSolvingTopics) assert.ok(html.includes(`>${topic}</li>`));
});

test("unknown document URLs render known document names without fabricated links", () => {
  const html = render({ ...empty, experience });
  assert.ok(html.includes("Certificate of internship") && html.includes("Letter of recommendation"));
  assert.ok(!html.includes("<a "));
  const fixture = { ...experience[0], documents: [{ label: "Test document", url: "https://example.test/document" }] };
  assert.ok(render({ ...empty, experience: [fixture] }).includes('href="https://example.test/document"'));
});

test("experience and hackathons are tiles, certificates are cards, and missing IDs and links are not shown", () => {
  const html = render(achievementsData, sampleCodingStats);
  assert.equal(html.match(/<li class="card">/g)?.length, 4);
  assert.equal(html.match(/<li [^>]*data-form-place="corner"/g)?.length, 3);
  // One real ID. "Delta Full Stack Certificate" and "IIT Bombay Workshop Certificate" are names, not IDs.
  assert.equal(html.match(/Copy credential/g)?.length, 1);
  assert.ok(html.includes("ID iCYD7o…pwJA"));
  assert.ok(!html.includes("Delta Full Stack Certificate") && !html.includes("IIT Bombay Workshop Certificate"));
  // Documents: a button or a chip with a link, or only a name.
  assert.match(html, /<a class="button button-tonal button--medium m3-state" href="[^"]+Hindsight" target="_blank"[^>]*>.*?GitHub submission/);
  assert.match(html, /<a class="m3-chip" href="\/certificates\/nvidia-deep-learning.pdf">/);
  assert.match(html, /<li><svg.*?<\/svg><span>Certificate of internship<\/span><\/li>/);
  assert.ok(!/winner|finalist|\baward|\blead(er)?\b|verified credential/i.test(html.replace(/<[^>]+>/g, " ")));
});

test("the ring's segments are separated, add up to a full circle and never disappear", () => {
  const segments = ringSegments([379, 349, 59]);
  segments.forEach(({ start, length }, index) => {
    const next = segments[index + 1]?.start ?? 2 * Math.PI * 100 + segments[0].start;
    // A round end of 12 on both sides leaves 8 between two segments.
    assert.ok(Math.abs(next - (start + length) - 32) < 1e-9);
  });
  assert.ok(ringSegments([1000, 1, 0]).every(({ length }) => length > 0));
});

test("the days of the calendar wait for their moment, and its months can be read without them", () => {
  const day = (date: string, count: number) => ({ id: date, date, level: Math.min(4, count), count });
  const html = renderToStaticMarkup(<GitHubHeatmap initialData={{
    totalContributions: 4, currentStreak: 1, longestStreak: 2, maxDay: { date: "2026-11-30", count: 3 },
    weeks: [[day("2026-11-29", 1), day("2026-11-30", 3)], [day("2026-12-06", 0)]],
    monthLabels: [{ month: "Nov", weekIndex: 0 }],
  }} />);
  assert.match(html, /<svg viewBox="0 0 27.5 105" aria-hidden="true" data-stage="far"><\/svg>/);
  assert.match(html, /November 2026<\/th><td>4<\/td>.*December 2026<\/th><td>0<\/td>/);
});

test("the page has one contents row and one difficulty control", () => {
  const html = render(achievementsData, sampleCodingStats);
  assert.equal(html.match(/<nav /g)?.length, 1);
  assert.deepEqual([...html.matchAll(/data-nav-pill="([^"]+)"/g)].map((match) => match[1]), ["achievement-coding", "achievement-experience", "achievement-hackathons", "achievement-certifications"]);
  assert.deepEqual([...html.matchAll(/name="leetcode-difficulty"[^>]*value="(\w+)"/g)].map((match) => match[1]), ["all", "easy", "medium", "hard"]);
});
