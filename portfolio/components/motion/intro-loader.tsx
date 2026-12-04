"use client";

import { lazy, Suspense, useEffect, useState } from "react";

import type { PreloadUpdate } from "@/lib/preload-manager";
import { afterIntro } from "@/lib/intro-ready";

const loadMotionRuntime = () => import("./motion-runtime");
const MotionRuntime = lazy(() => loadMotionRuntime().then(({ MotionRuntime }) => ({ default: MotionRuntime })));

type IntroBoot = {
  started: number; progress: number; display: number; closed: boolean; reason?: string;
  events: PreloadUpdate[]; startedTasks?: boolean;
  track: (id: string, weight: number, label: string, work: () => Promise<unknown>, timeout?: number) => void;
  observeRoute: (path: string) => Promise<void>;
  finish: (reason: string) => void;
};
declare global { interface Window { __portfolioIntro?: IntroBoot } }

export function IntroLoader() {
  useEffect(() => {
    const boot = window.__portfolioIntro;
    if (!boot || boot.startedTasks) return;
    boot.startedTasks = true;
    boot.track("motion", 10, "Preparing the interface", loadMotionRuntime);
    boot.track("search", 10, "Warming up search", async () => { await import("@/components/command-palette"); });
    boot.track("featured", 2, "Preparing projects", async () => { const { getFeaturedProjects } = await import("@/content/projects"); await Promise.all(getFeaturedProjects().slice(0, 3).map((project) => boot.observeRoute(`/projects/${project.slug}`))); }, 600);
    boot.track("route:/", 6, "Preparing pages", async () => {});
    for (const path of ["/projects", "/about", "/skills", "/achievements", "/contact"]) {
      boot.track(`route:${path}`, 6, "Preparing pages", () => boot.observeRoute(path));
    }
  }, []);

  return null;
}

export function DeferredMotionRuntime() {
  const [ready, setReady] = useState(false);
  useEffect(() => afterIntro(() => setReady(true)), []);
  return ready ? <Suspense fallback={null}><MotionRuntime /></Suspense> : null;
}
