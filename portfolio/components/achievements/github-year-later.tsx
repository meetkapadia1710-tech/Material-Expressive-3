"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { achievementsPageCopy } from "@/content/achievements";
import type { GitHubCalendarWithMeta } from "@/lib/github-calendar";
import styles from "./github.module.css";

const GitHubYear = dynamic(() => import("./github-year").then((module) => module.GitHubYear));

/** In place of the year when the server had no calendar: asks for it once more. */
export function GitHubYearLater() {
  const [data, setData] = useState<GitHubCalendarWithMeta | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/github-calendar", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((live) => { if (live?.weeks?.length) setData(live); })
      .catch(() => { /* It keeps saying that the data is not available. */ });
    return () => controller.abort();
  }, []);

  return data ? <GitHubYear data={data} late /> : <p className={styles.missing} role="status">{achievementsPageCopy.github.calendarUnavailable}</p>;
}
