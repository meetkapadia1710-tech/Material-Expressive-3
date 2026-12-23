"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { sharedProjectMotionQuery } from "./shared-project-element";
import type Lenis from "lenis";
import { readMotionMilliseconds, readMotionValue } from "./motion-tokens";
import { mountScrollReveals } from "@/lib/scroll-reveal";
import { registerViewTransition, skipActiveViewTransition } from "./view-transition-coordinator";
import { interfaceCopy } from "@/content/interface";
import { navigation } from "@/content/profile";
import { projects } from "@/content/projects";

type RouteViewTransition = {
  skipTransition: () => void;
  finished: Promise<void>;
  ready?: Promise<void>;
  updateCallbackDone?: Promise<void>;
};
type RouteTransitionDocument = Document & { startViewTransition?: (update: () => void | Promise<void>) => RouteViewTransition };
type RouteIntent = { direction: 1 | -1; shared: boolean; to: string };

/** The navigation indicator leaves first. In the navigation it starts on the press, so a normal click has used this up already. */
const INDICATOR_LEAD_MS = 70;

function routePosition(path: string) {
  const detail = path.match(/^\/projects\/[^/]+\/?$/);
  if (detail) return (navigation.findIndex((item) => item.href === "/projects") + 0.5);
  const index = navigation.findIndex((item) => item.href === path);
  return index < 0 ? 0 : index;
}

function isProjectCollectionDetailPair(from: string, to: string) {
  const isCollection = (path: string) => path === "/" || path === "/projects";
  const isDetail = (path: string) => /^\/projects\/[^/]+\/?$/.test(path);
  return (isDetail(from) && isCollection(to)) || (isCollection(from) && isDetail(to));
}

function projectCollectionOrigin(path: string) {
  return path === "/" ? "home" : path === "/projects" ? "catalog" : null;
}

function routeTitle(path: string) {
  const navItem = navigation.find((item) => item.href === path);
  if (navItem) return navItem.label;
  const match = path.match(/^\/projects\/([^/]+)\/?$/);
  if (match) return projects.find((project) => project.slug === match[1])?.name ?? "Project";
  return "Page";
}

// Content remains visible without JavaScript, and nothing here removes it from the
// accessibility tree. A page with `data-reveal` items gets those (M3E_MOTION.md);
// every other page still has the old reveal of its sections and cards.
function Reveal({ pathname }: { pathname: string }) {
  useEffect(() => {
    const main = document.querySelector("main");
    return main ? mountScrollReveals(main) : undefined;
  }, [pathname]);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)");
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    const seen = new WeakSet<Element>();
    const animations = new Map<Element, Animation[]>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        seen.add(entry.target);
        const element = entry.target as HTMLElement;
        if (element.matches("[data-morph-in-view]")) { element.dataset.morphed = "true"; continue; }
        if (element.contains(document.activeElement)) continue;
        const siblings = Array.from(element.parentElement?.children ?? []);
        const delay = Math.min(siblings.indexOf(element) % 4, 3) * readMotionMilliseconds("--motion-stagger-step", 35);
        const spatial = element.animate([{ transform: "translateY(12px)" }, { transform: "translateY(0)" }], {
          duration: readMotionMilliseconds("--motion-duration-reveal", 340), delay,
          easing: readMotionValue("--motion-project-content-easing", "cubic-bezier(.2,.75,.2,1)"),
        });
        const effects = element.animate([{ opacity: 0.65 }, { opacity: 1 }], {
          duration: readMotionMilliseconds("--motion-duration-reveal", 340), delay,
          easing: readMotionValue("--motion-project-content-easing", "cubic-bezier(.2,.75,.2,1)"),
        });
        const active = [spatial, effects];
        animations.set(element, active);
        const cleanFinished = () => {
          if (active.every((item) => item.playState === "finished" || item.playState === "idle")) animations.delete(element);
        };
        spatial.onfinish = cleanFinished;
        effects.onfinish = cleanFinished;
      }
    }, { threshold: 0.08 });
    const main = document.querySelector("main");
    const selector = main?.querySelector("[data-reveal]") ? "[data-morph-in-view]" : "section, .project-card, [data-project-slug], [data-morph-in-view]";
    const watch = (element: Element) => {
      if (seen.has(element) || reduced.matches) return;
      observer.observe(element);
    };
    main?.querySelectorAll(selector).forEach(watch);

    let scheduledScan = false;
    const addedNodesQueue: Node[] = [];
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (let i = 0; i < record.addedNodes.length; i++) {
          addedNodesQueue.push(record.addedNodes[i]);
        }
      }
      if (scheduledScan) return;
      scheduledScan = true;
      requestAnimationFrame(() => {
        scheduledScan = false;
        const nodes = addedNodesQueue.splice(0, addedNodesQueue.length);
        for (const node of nodes) {
          if (node instanceof Element) {
            if (node.matches(selector)) watch(node);
            node.querySelectorAll(selector).forEach(watch);
          }
        }
      });
    });
    if (main) mutations.observe(main, { childList: true, subtree: true });
    const onFocus = (event: FocusEvent) => { animations.forEach((items, element) => { if (event.target instanceof Node && element.contains(event.target)) { items.forEach((animation) => animation.cancel()); animations.delete(element); } }); };
    main?.addEventListener("focusin", onFocus);
    const stopForReducedMotion = () => { if (reduced.matches) { observer.disconnect(); animations.forEach((items) => items.forEach((animation) => animation.cancel())); animations.clear(); } };
    reduced.addEventListener("change", stopForReducedMotion);
    return () => { observer.disconnect(); mutations.disconnect(); main?.removeEventListener("focusin", onFocus); reduced.removeEventListener("change", stopForReducedMotion); animations.forEach((items) => items.forEach((animation) => animation.cancel())); };
  }, [pathname]);
  return null;
}

export function MotionRuntime() {
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useRef<Lenis | null>(null);
  const initialPath = useRef(pathname);
  const activePath = useRef(pathname);
  const historyNavigation = useRef(false);
  const enterFromHistory = useRef(false);
  const pendingPath = useRef<{ pathname: string; resolve: () => void } | null>(null);
  const activeRouteTransition = useRef<RouteViewTransition | null>(null);
  const routeScrollPositions = useRef(new Map<string, number>());
  const announcement = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const eligible = matchMedia("(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)");
    let dispose: (() => void) | undefined;
    let generation = 0;
    const sync = async () => {
      const current = ++generation;
      dispose?.(); dispose = undefined;
      if (!eligible.matches) return;
      try { const { mountPointerEffects } = await import("./pointer-effects"); if (current === generation) dispose = mountPointerEffects(); }
      catch { /* Decorative enhancement: retain native controls if the chunk is unavailable. */ }
    };
    void sync(); eligible.addEventListener("change", sync);
    return () => { ++generation; dispose?.(); eligible.removeEventListener("change", sync); };
  }, []);

  useEffect(() => {
    const coarse = matchMedia("(hover: none), (pointer: coarse)");
    const canTouch = () => coarse.matches || navigator.maxTouchPoints > 0;
    let dispose: (() => void) | undefined;
    let generation = 0;
    const sync = async () => {
      const current = ++generation;
      dispose?.();
      dispose = undefined;
      if (!canTouch()) return;
      try {
        const { mountTouchEffects } = await import("./touch-effects");
        if (current === generation) dispose = mountTouchEffects();
      } catch {
        /* Decorative touch feedback: retain native controls if unavailable. */
      }
    };
    void sync();
    coarse.addEventListener("change", sync);
    return () => {
      ++generation;
      dispose?.();
      coarse.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const viewTransitionDocument = document as RouteTransitionDocument;
    const routeRoot = document.documentElement;
    const supportsViewTransitions = () => typeof viewTransitionDocument.startViewTransition === "function";

    const waitForPath = (targetPath: string) => {
      pendingPath.current?.resolve();
      let finish = () => {};
      const arrived = new Promise<void>((resolve) => {
        // Signal-based resolution: Resolves immediately upon pathname commit in useEffect([pathname]).
        // 1500ms safety timeout acts strictly as a fallback in case React aborts navigation.
        const timeout = window.setTimeout(() => finish(), 1500);
        finish = () => {
          window.clearTimeout(timeout);
          if (pendingPath.current?.resolve === finish) pendingPath.current = null;
          resolve();
        };
      });
      pendingPath.current = { pathname: targetPath, resolve: finish };
      return { arrived, isWanted: () => pendingPath.current?.resolve === finish };
    };

    let pressedAt = 0;
    let lead = 0;
    const cancelLead = () => { const waiting = lead !== 0; window.clearTimeout(lead); lead = 0; return waiting; };
    const onPress = (event: PointerEvent) => {
      pressedAt = (event.target as Element | null)?.closest("[data-nav-item]") ? performance.now() : 0;
    };

    const sendIntent = (from: string, to: string, shared: boolean) => {
      const fromPosition = routePosition(from);
      const toPosition = routePosition(to);
      const direction: 1 | -1 = fromPosition === toPosition ? 1 : toPosition > fromPosition ? 1 : -1;
      const intent: RouteIntent = { direction, shared, to };
      routeRoot.dataset.routeDirection = direction === 1 ? "forward" : "backward";
      window.dispatchEvent(new CustomEvent<RouteIntent>("portfolio:route-intent", { detail: intent }));
      return intent;
    };

    const runNativeTransition = (update: () => void | Promise<void>) => {
      if (!supportsViewTransitions()) return false;
      skipActiveViewTransition();
      // The old and the new page get different names, so neither takes the other's place or size.
      routeRoot.dataset.routeTransition = "leave";
      try {
        const transition = viewTransitionDocument.startViewTransition(async () => {
          try {
            await update();
          } catch {
            // Callback execution interrupted or skipped
          }
          if (activeRouteTransition.current === transition) routeRoot.dataset.routeTransition = "enter";
        });
        if (transition.ready) void transition.ready.catch(() => {});
        if (transition.updateCallbackDone) void transition.updateCallbackDone.catch(() => {});
        activeRouteTransition.current = transition;
        registerViewTransition("route", transition, () => { delete routeRoot.dataset.routeTransition; });
        void transition.finished.catch(() => {}).finally(() => {
          if (activeRouteTransition.current === transition) {
            activeRouteTransition.current = null;
            delete routeRoot.dataset.routeTransition;
          }
        });
        return true;
      } catch {
        delete routeRoot.dataset.routeTransition;
        return false;
      }
    };

    const currentUrl = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

    /** Going to the page that is still here drops the one on its way. */
    const stayHere = () => {
      const loading = pendingPath.current;
      if (!cancelLead() && !loading) return;
      if (loading) {
        loading.resolve();
        skipActiveViewTransition();
        // The newest navigation wins, so this replaces the one that is still loading.
        router.replace(currentUrl(), { scroll: false });
      }
      sendIntent(activePath.current, activePath.current, false);
    };

    const pushRoute = (href: string, shared = false, mobileDestination = false) => {
      const target = new URL(href, window.location.href);
      if (target.origin !== window.location.origin) return;
      const currentPath = activePath.current;
      const destination = `${target.pathname}${target.search}${target.hash}`;
      if (target.pathname === currentPath) {
        stayHere();
        if (destination !== currentUrl()) router.push(destination, { scroll: false });
        return;
      }
      cancelLead();
      routeScrollPositions.current.set(currentPath, window.scrollY);
      if (mobileDestination && !routeScrollPositions.current.has(target.pathname)) routeScrollPositions.current.set(target.pathname, 0);
      historyNavigation.current = mobileDestination;
      sendIntent(currentPath, target.pathname, shared);
      if (shared) routeRoot.dataset.projectOrigin = projectCollectionOrigin(currentPath) ?? "";

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const go = () => {
        lead = 0;
        if (!shared && !reduced && supportsViewTransitions()) {
          const pathChange = waitForPath(target.pathname);
          const started = runNativeTransition(async () => {
            // The browser runs this even when a newer press has skipped the transition.
            if (!pathChange.isWanted()) return;
            router.push(destination, { scroll: false });
            await pathChange.arrived;
          });
          if (started) return;
        }
        router.push(destination, { scroll: false });
      };
      const wait = reduced ? 0 : INDICATOR_LEAD_MS - (pressedAt ? performance.now() - pressedAt : 0);
      pressedAt = 0;
      if (wait > 8) lead = window.setTimeout(go, wait);
      else go();
    };

    const onNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target || link.download || link.hasAttribute("data-no-route-transition")) return;
      const target = new URL(link.href);
      if (target.origin !== window.location.origin) return;
      if (target.pathname === activePath.current) { stayHere(); return; }
      cancelLead();

      const canShare = matchMedia(sharedProjectMotionQuery).matches;
      const shared = link.hasAttribute("data-project-transition") && canShare && /^\/projects\/[^/]+\/?$/.test(target.pathname);
      routeScrollPositions.current.set(activePath.current, window.scrollY);
      historyNavigation.current = false;
      if (shared) {
        routeRoot.dataset.projectOrigin = projectCollectionOrigin(activePath.current) ?? "";
        sendIntent(activePath.current, target.pathname, true);
        link.closest(".project-card, [data-project-slug]")?.getAnimations().forEach((animation) => animation.cancel());
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      skipActiveViewTransition();
      try {
        activeRouteTransition.current?.skipTransition();
      } catch {}
      router.prefetch(target.pathname);
      pushRoute(`${target.pathname}${target.search}${target.hash}`, false, link.hasAttribute("data-mobile-destination"));
    };

    const onRouteRequest = (event: Event) => {
      const href = (event as CustomEvent<string>).detail;
      if (typeof href !== "string") return;
      event.preventDefault();
      pushRoute(href);
    };

    const onHistory = () => {
      cancelLead();
      pendingPath.current?.resolve();
      const from = activePath.current;
      const to = window.location.pathname;
      routeScrollPositions.current.set(from, window.scrollY);
      historyNavigation.current = true;
      const canShare = matchMedia(sharedProjectMotionQuery).matches;
      const pair = isProjectCollectionDetailPair(from, to);
      const enteringDetail = pair && projectCollectionOrigin(from) !== null;
      if (canShare && enteringDetail) routeRoot.dataset.projectOrigin = projectCollectionOrigin(from) ?? "";
      const sharedProjectNavigation = canShare && pair && (enteringDetail || routeRoot.dataset.projectOrigin === projectCollectionOrigin(to));
      sendIntent(from, to, sharedProjectNavigation);
      // The new page is drawn as soon as this returns, too early for a view
      // transition to keep a picture of the old one: only the new page moves.
      enterFromHistory.current = from !== to && !sharedProjectNavigation && !matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches;
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const isAbort =
        (reason instanceof DOMException && reason.name === "AbortError") ||
        (typeof reason === "object" && reason !== null && (reason.name === "AbortError" || String(reason.message).includes("skipTransition") || String(reason.message).includes("Transition was skipped")));
      if (isAbort) {
        event.preventDefault();
        event.stopImmediatePropagation?.();
      }
    };

    window.addEventListener("unhandledrejection", onUnhandledRejection, true);
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("click", onNavigation, true);
    window.addEventListener("portfolio:route-request", onRouteRequest);
    window.addEventListener("portfolio:history", onHistory);
    return () => {
      cancelLead();
      window.removeEventListener("unhandledrejection", onUnhandledRejection, true);
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("click", onNavigation, true);
      window.removeEventListener("portfolio:route-request", onRouteRequest);
      window.removeEventListener("portfolio:history", onHistory);
      pendingPath.current?.resolve();
      try {
        activeRouteTransition.current?.skipTransition();
      } catch {}
      delete routeRoot.dataset.routeTransition;
    };
  }, [router]);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const touch = matchMedia("(pointer: coarse)");
    let cleanup: (() => void) | undefined;
    let generation = 0;
    const setup = async () => {
      const current = ++generation;
      cleanup?.(); cleanup = undefined;
      if (reduced.matches || touch.matches) return;
      const [{ default: Lenis }, { frame, cancelFrame }] = await Promise.all([import("lenis"), import("framer-motion")]);
      if (current !== generation) return;
      const instance = new Lenis({ autoRaf: false, smoothWheel: true, stopInertiaOnNavigate: true });
      lenis.current = instance;
      const tick = ({ timestamp }: { timestamp: number }) => instance.raf(timestamp);
      frame.update(tick, true);
      const onAnchor = (event: MouseEvent) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element | null)?.closest("a[href^='#']") as HTMLAnchorElement | null;
        if (!link || link.hash === "#main-content" || !link.hash) return;
        let target: HTMLElement | null = null;
        try { target = document.getElementById(decodeURIComponent(link.hash.slice(1))); } catch { return; }
        if (!target) return;
        event.preventDefault();
        history.pushState(null, "", link.hash);
        // A screen reader scrolls to a link and presses it at once. Start from where the
        // page is now, not from where it was before that.
        instance.scrollTo(window.scrollY, { immediate: true, force: true });
        instance.scrollTo(target, { offset: -36 });
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      };
      document.addEventListener("click", onAnchor);
      cleanup = () => { document.removeEventListener("click", onAnchor); cancelFrame(tick); instance.destroy(); if (lenis.current === instance) lenis.current = null; };
    };
    void setup();
    reduced.addEventListener("change", setup); touch.addEventListener("change", setup);
    return () => { ++generation; cleanup?.(); reduced.removeEventListener("change", setup); touch.removeEventListener("change", setup); };
  }, []);

  useEffect(() => {
    if (initialPath.current === pathname) return;
    initialPath.current = pathname;
    activePath.current = pathname;

    // Signal-based resolution: The new route has committed to the DOM.
    // Immediately release the view transition lock without waiting on any rAF.
    if (pendingPath.current) {
      pendingPath.current.resolve();
      pendingPath.current = null;
    }

    const restoringHistory = historyNavigation.current;
    historyNavigation.current = false;
    const hash = window.location.hash;
    const main = document.getElementById("main-content");
    const heading = main?.querySelector<HTMLElement>("h1") ?? main;
    if (heading && !heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
    if (announcement.current) announcement.current.textContent = interfaceCopy.routeChanged(routeTitle(pathname));

    const finish = () => {
      if (hash) {
        let target: HTMLElement | null = null;
        try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { target = null; }
        if (target) {
          target.setAttribute("tabindex", "-1");
          if (lenis.current) lenis.current.scrollTo(target, { offset: -36, immediate: true });
          else target.scrollIntoView();
          target.focus({ preventScroll: true });
        }
      } else if (restoringHistory) {
        lenis.current?.resize();
        const remembered = routeScrollPositions.current.get(pathname);
        if (remembered !== undefined) window.scrollTo({ top: remembered, behavior: "instant" });
        lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
        lenis.current?.scrollTo(0, { immediate: true, force: true });
      }
    };

    // In place in the first frame; the second pass corrects it once sections that
    // were skipped have their real height.
    finish();
    requestAnimationFrame(() => requestAnimationFrame(finish));

    if (enterFromHistory.current) {
      enterFromHistory.current = false;
      const surface = document.querySelector(".route-transition-surface");
      if (!surface) return;
      const enter = (frames: PropertyIndexedKeyframes, token: string) => {
        const [duration, ...curve] = readMotionValue(token, "300ms ease-out").split(" ");
        surface.animate(frames, { duration: Number.parseFloat(duration), easing: curve.join(" ") });
      };
      enter({ opacity: [0, 1] }, "--m3-effects-default");
      enter({ translate: [getComputedStyle(surface).getPropertyValue("--route-from").trim() || "12px 0px", "0px 0px"] }, "--m3-spatial-default");
    }
  }, [pathname]);

  // Idle prefetcher for main routes: respects Save-Data and 2G connections
  useEffect(() => {
    if (typeof window === "undefined" || window.__portfolioIntro) return;
    const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (matchMedia("(pointer: coarse)").matches || conn?.saveData || conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g") return;

    const routesToPrefetch = navigation.map((item) => item.href);
    let currentIndex = 0;

    const prefetchStep = (deadline?: { timeRemaining: () => number; didTimeout: boolean }) => {
      while (currentIndex < routesToPrefetch.length && (!deadline || deadline.timeRemaining() > 5 || deadline.didTimeout)) {
        const href = routesToPrefetch[currentIndex++];
        if (href && href !== activePath.current) {
          router.prefetch(href);
        }
      }
      if (currentIndex < routesToPrefetch.length) {
        if ("requestIdleCallback" in window) {
          window.requestIdleCallback(prefetchStep, { timeout: 3000 });
        } else {
          setTimeout(prefetchStep, 500);
        }
      }
    };

    if ("requestIdleCallback" in window) {
      const handle = window.requestIdleCallback(prefetchStep, { timeout: 2000 });
      return () => {
        if ("cancelIdleCallback" in window) window.cancelIdleCallback(handle);
      };
    } else {
      const timer = setTimeout(prefetchStep, 1000);
      return () => clearTimeout(timer);
    }
  }, [router]);

  return <><Reveal pathname={pathname} /><p ref={announcement} className="sr-only" aria-live="polite" aria-atomic="true" /></>;
}
