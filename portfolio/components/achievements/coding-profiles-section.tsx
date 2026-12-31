"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { CodingProfile } from "@/content/achievements";
import type { ContentLink, LinkId } from "@/content/types";
import { getAchievementsContent } from "@/lib/achievements";
import type { CodingStatsBundle } from "@/lib/coding-stats";
import { stampCodingStat } from "@/lib/coding-stats-core";
import profileStyles from "./coding-profiles.module.css";
import { LeetCodeWidget } from "./leetcode-widget";
import { PlatformProfileCard } from "./platform-profile-card";
import { Patterns } from "./patterns";
import tileStyles from "./achievement-tiles.module.css";

const STORAGE_KEY = "meet-portfolio:coding-stats:v1";
const LATEST_SYNC_MS = 2600;

type LeetCode = NonNullable<CodingStatsBundle["leetcode"]>;

/** An older copy of the endpoint, from the service worker, may not add up. The parts decide. */
function normalizeLeetCode(raw: LeetCode): LeetCode {
  const count = (value: unknown) => Math.max(0, Number(value) || 0);
  const [easy, medium, hard] = [count(raw.easy?.count), count(raw.medium?.count), count(raw.hard?.count)];
  const total = easy + medium + hard;
  const percentage = (part: number) => total ? Math.round(part / total * 1000) / 10 : 0;
  return stampCodingStat({
    ...raw, total, totalDisplay: `${total}`,
    easy: { count: easy, percentage: percentage(easy) },
    medium: { ...raw.medium, count: medium, percentage: percentage(medium) },
    hard: { count: hard, percentage: percentage(hard) },
  });
}

function readStored(): CodingStatsBundle | null {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return stored && typeof stored === "object" ? stored : null;
  } catch {
    return null;
  }
}

/** Runs once the page has nothing better to do. Returns the way to cancel it. */
function whenIdle(task: () => void) {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(task, { timeout: LATEST_SYNC_MS });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(task, 200);
  return () => clearTimeout(id);
}

/** What just arrived wins. Anything missing comes from the last good copy and says so. */
function merge(incoming: CodingStatsBundle | null, saved: CodingStatsBundle | null): CodingStatsBundle | null {
  const base = incoming ?? saved;
  if (!base) return null;
  const cached = <T extends object>(stat: T | null | undefined) => stat ? stampCodingStat({ ...stat, source: "cache" as const }) : null;
  return stampCodingStat({
    ...base,
    leetcode: incoming?.leetcode ?? cached(saved?.leetcode),
    geeksforgeeks: incoming?.geeksforgeeks ?? cached(saved?.geeksforgeeks),
    codechef: incoming?.codechef ?? saved?.codechef ?? null,
  });
}

export function CodingProfilesSection({ codingProfiles, links, initialCodingStats, children }: {
  codingProfiles: readonly CodingProfile[];
  links: Partial<Record<LinkId, ContentLink>>;
  /** Leave it out to show only what the profiles themselves say. */
  initialCodingStats?: CodingStatsBundle | null;
  children?: ReactNode;
}) {
  const [bundle, setBundle] = useState(initialCodingStats ?? null);
  const hasStats = initialCodingStats !== undefined;

  useEffect(() => {
    if (!hasStats) return;
    const controller = new AbortController();
    const showSaved = () => setBundle((current) => merge(null, current ?? readStored()));
    const sync = async () => {
      try {
        const response = await fetch("/api/coding-stats", { signal: controller.signal });
        if (!response.ok) return showSaved();
        const incoming: CodingStatsBundle = await response.json();
        const { leetcode, geeksforgeeks, codechef } = incoming;
        setBundle((current) => merge(stampCodingStat({
          ...incoming,
          leetcode: leetcode && normalizeLeetCode(leetcode),
          geeksforgeeks: geeksforgeeks && stampCodingStat(geeksforgeeks),
          codechef: codechef && stampCodingStat(codechef),
        }), current ?? readStored()));
      } catch {
        if (!controller.signal.aborted) showSaved();
      }
    };
    const cancel = whenIdle(() => void sync());
    window.addEventListener("offline", showSaved);
    window.addEventListener("online", sync);
    return () => {
      cancel();
      controller.abort();
      window.removeEventListener("offline", showSaved);
      window.removeEventListener("online", sync);
    };
  }, [hasStats]);

  useEffect(() => {
    if (!bundle?.leetcode && !bundle?.geeksforgeeks) return;
    return whenIdle(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bundle));
      } catch {
        // Storage is full or not allowed. The page works without it.
      }
    });
  }, [bundle]);

  const { profiles } = getAchievementsContent({ experience: [], hackathons: [], certifications: [], topics: [], codingProfiles, links }, hasStats ? bundle : undefined);
  const leetCodeProfile = profiles.find(({ id }) => id === "leetcode");
  const leetCode = leetCodeProfile ? bundle?.leetcode ?? null : null;
  // With its numbers LeetCode has the panel. Without them it is a tile like the others.
  const tiles = leetCode ? profiles.filter((profile) => profile !== leetCodeProfile) : profiles;

  return <>
    <LeetCodeWidget stats={leetCode} href={leetCodeProfile?.href} />
    {tiles.length ? (
      <div className={`${profileStyles.platforms} next-frame`} data-later="once" data-whole>
        {tiles.map((profile) => <PlatformProfileCard key={profile.id} profile={profile} />)}
        <span data-whole-end hidden />
      </div>
    ) : null}
    <div className={`${tileStyles.practice} next-frame`} data-later="once">
      {leetCode?.patterns.length ? <Patterns patterns={leetCode.patterns} /> : null}
      {children}
    </div>
  </>;
}
