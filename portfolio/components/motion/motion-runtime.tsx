"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { holdNoPage, holdPage } from "./held-page";
import { readMotionMilliseconds, readMotionValue } from "./motion-tokens";
import { mountScrollReveals } from "@/lib/scroll-reveal";
import { placeOfProject, ProjectHandover, projectBetween, returnToProject, type ProjectPlace } from "@/lib/shared-project";
import { registerViewTransition, skipActiveViewTransition, type ViewTransitionHandle } from "./view-transition-coordinator";
import { interfaceCopy } from "@/content/interface";
import { navigation } from "@/content/profile";
import { projects } from "@/content/projects";

/** Where a page was left. */
type PagePlace = { top: number; project?: ProjectPlace | null };
type RouteTransitionDocument = Document & { startViewTransition?: (update: () => void | Promise<void>) => ViewTransitionHandle };
export type RouteIntent = { direction: 1 | -1; to: string };
/** A page that was asked for and is not here yet. `enters`: React may put it in the document at any moment. */
type Change = { href: string; path: string; since: number; enters?: boolean; arrived: Promise<void>; arrive: () => void; stop: () => void };
/** What is used here of the Navigation API (Chrome 102, Safari 26.2, Firefox 147). */
type NavigateEvent = Event & { navigationType: string; destination: { url: string; sameDocument: boolean } };

/** The navigation indicator leaves first. In the navigation it starts on the press, so a normal click has used this up already. */
const INDICATOR_LEAD_MS = 70;
/** The new page is drawn by then, so it only has to be put in its place. */
const LONGEST_FREEZE_MS = 1500;
/** A second press on the same link within this time is a double click. */
const DOUBLE_CLICK_MS = 500;

const PLACES_KEY = "meet-portfolio-places";
/** Kept for a reload too: phones reload a tab that was asleep. */
function storedPlaces() {
  try { return new Map<string, PagePlace>(JSON.parse(sessionStorage.getItem(PLACES_KEY) ?? "[]")); } catch { return new Map<string, PagePlace>(); }
}

function returnTo({ top, project }: PagePlace) {
  window.scrollTo({ top, behavior: "instant" });
  // More exact: sections above it that nobody has seen yet only have a guessed height.
  if (project) returnToProject(project);
}

/**
 * On "back" a browser scrolls first, while the old page is still there. That page would jump
 * before it can be photographed. So the page that is left goes to "motion-runtime", which
 * scrolls when the visitor comes back to it. The one that is here belongs to the browser, for
 * a reload and for links within the page. Each entry in the history has its own setting.
 */
const leaveScrollTo = (whom: "motion-runtime" | "browser") => { window.history.scrollRestoration = whom === "browser" ? "auto" : "manual"; };
const scrollsHere = () => window.history.scrollRestoration === "manual";

/** A dialog on its way out lies above both pages, so the change waits until it cannot be seen any more. */
function untilDialogsLeft() {
  const fades = Array.from(document.querySelectorAll("dialog:not([open])"), (dialog) => dialog.getAnimations()).flat()
    .filter((animation) => (animation as CSSTransition).transitionProperty === "opacity");
  return Math.max(0, ...fades.map(({ effect, currentTime }) => Number(effect?.getComputedTiming().endTime ?? 0) - Number(currentTime ?? 0)));
}

const isProject = (path: string) => /^\/projects\/[^/]+\/?$/.test(path);
const projectAt = (path: string) => isProject(path) ? projects.find(({ slug }) => slug === path.split("/")[2]) : undefined;

/** In navigation order. The projects come right after their list, in their own order. */
function routePosition(path: string) {
  const index = navigation.findIndex((item) => item.href === (isProject(path) ? "/projects" : path));
  return Math.max(0, index) + (isProject(path) ? 0.5 + (projectAt(path)?.order ?? 0) / 1000 : 0);
}

function routeTitle(path: string) {
  return navigation.find((item) => item.href === path)?.label ?? (isProject(path) ? projectAt(path)?.name ?? "Project" : "Page");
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
    if (pathname.startsWith("/projects") || main?.querySelector("[data-reveal]")) return;
    const selector = "section, .project-card";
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
  const onItsWay = useRef<Change | null>(null);
  const places = useRef(new Map<string, PagePlace>());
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
    const routeRoot = document.documentElement;
    const page = document as RouteTransitionDocument;
    const canPlay = () => Boolean(page.startViewTransition) && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const currentUrl = () => `${window.location.pathname}${window.location.search}${window.location.hash}`;

    let pressedAt = 0;
    const onPress = (event: PointerEvent) => {
      pressedAt = (event.target as Element | null)?.closest("[data-nav-item]") ? performance.now() : 0;
    };

    const directionOf = (from: string, to: string) => routePosition(to) < routePosition(from) ? -1 : 1;
    const remember = (from: string, to: string) => {
      places.current.set(from, { top: window.scrollY, project: placeOfProject(from, to) });
      try { sessionStorage.setItem(PLACES_KEY, JSON.stringify([...places.current])); } catch { /* No storage: only a reload forgets them. */ }
    };
    const leave = (from: string, to: string) => {
      remember(from, to);
      // What opened in the shell returns to its control. What opened on the page goes with the page.
      document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((dialog) => { if (!dialog.closest("main")) dialog.close(); });
      window.dispatchEvent(new CustomEvent<RouteIntent>("portfolio:route-intent", { detail: { direction: directionOf(from, to), to } }));
    };

    /** A newer press takes over from the page that is on its way. */
    const expect = (change: Change | null) => {
      const last = onItsWay.current;
      onItsWay.current = change;
      if (last) { last.stop(); skipActiveViewTransition(); }
      return last;
    };

    let playing: ViewTransitionHandle | null = null;
    /** Photographs the old page, lets the new one in and plays the change. */
    const play = (change: Change, letIn: () => void) => {
      if (onItsWay.current !== change) return;
      const from = activePath.current;
      const to = change.path;
      skipActiveViewTransition();
      remember(from, to);
      const handover = ProjectHandover.between(from, to);
      // Projects lie beside each other, like the links between them.
      const [back, on] = isProject(from) && isProject(to) ? ["previous", "next"] : ["backward", "forward"];
      routeRoot.dataset.routeDirection = directionOf(from, to) === 1 ? on : back;
      // An open dialog dims the page and goes with it.
      routeRoot.toggleAttribute("data-route-dimmed", Boolean(document.querySelector("dialog[open]")));
      // The old and the new page get different names, so neither takes the other's place or size.
      routeRoot.dataset.routeTransition = "leave";
      const transition = page.startViewTransition!(async () => {
        // The browser runs this even when a newer press has skipped the transition.
        if (onItsWay.current !== change) return;
        change.enters = true;
        letIn();
        const limit = window.setTimeout(change.arrive, LONGEST_FREEZE_MS);
        await change.arrived;
        window.clearTimeout(limit);
        if (playing !== transition) return;
        routeRoot.dataset.routeTransition = "enter";
        if (handover?.arrive()) routeRoot.dataset.routeDirection = isProject(to) ? "open" : "close";
      });
      const end = () => {
        handover?.finish();
        if (playing !== transition) return;
        playing = null;
        delete routeRoot.dataset.routeTransition;
        delete routeRoot.dataset.routeDimmed;
      };
      playing = transition;
      registerViewTransition("route", transition, end);
      void transition.ready?.then(() => handover?.play()).catch(() => {});
      void transition.finished.catch(() => {}).finally(end);
    };

    /** Takes the visitor to another page. `draw` gives it to the router, `wait` is the head start of the indicator. */
    const changePage = (href: string, draw: () => void, { wait = 0, later = false } = {}) => {
      const { pathname: path } = new URL(href, window.location.href);
      const since = performance.now();
      const start = since + wait;
      let arrive = () => {};
      let timer = 0;
      const arrived = new Promise<void>((resolve) => { arrive = resolve; });
      const change: Change = { href, path, since, arrived, arrive, stop: () => { window.clearTimeout(timer); arrive(); } };
      expect(change);
      const plays = canPlay();
      const go = () => {
        if (plays) {
          const letIn = holdPage(path, () => { timer = window.setTimeout(() => play(change, letIn), Math.max(start - performance.now(), untilDialogsLeft())); });
        } else holdNoPage();
        draw();
      };
      if (later) timer = window.setTimeout(go);
      else if (!plays && wait) timer = window.setTimeout(go, wait);
      else go();
    };

    /** Going to the page that is still here drops the one on its way. */
    const stayHere = () => {
      if (!expect(null)) return;
      holdNoPage();
      leaveScrollTo("browser");
      // The newest navigation wins, so this replaces the one that is still loading.
      router.replace(currentUrl(), { scroll: false });
      leave(activePath.current, activePath.current);
    };

    /** `returns`: the page opens where it was left, as with the browser's back button. */
    const pushRoute = (href: string, returns = false) => {
      const target = new URL(href, window.location.href);
      if (target.origin !== window.location.origin) return;
      const currentPath = activePath.current;
      const destination = `${target.pathname}${target.search}${target.hash}`;
      if (target.pathname === currentPath) {
        stayHere();
        if (destination !== currentUrl()) router.push(destination, { scroll: false });
        return;
      }
      if (onItsWay.current?.href === destination && performance.now() - onItsWay.current.since < DOUBLE_CLICK_MS) return;
      if (returns && !places.current.has(target.pathname)) places.current.set(target.pathname, { top: 0 });
      historyNavigation.current = returns;
      leave(currentPath, target.pathname);
      // A card answers at once: it is what was pressed.
      const atOnce = projectBetween(currentPath, target.pathname) || matchMedia("(prefers-reduced-motion: reduce)").matches;
      const wait = atOnce ? 0 : Math.max(0, INDICATOR_LEAD_MS - (pressedAt ? performance.now() - pressedAt : 0));
      pressedAt = 0;
      changePage(destination, () => { leaveScrollTo("motion-runtime"); router.push(destination, { scroll: false }); }, { wait });
    };

    const onNavigation = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target || link.download || link.hasAttribute("data-no-route-transition")) return;
      const target = new URL(link.href);
      if (target.origin !== window.location.origin) return;
      if (target.pathname === activePath.current) { stayHere(); return; }
      event.preventDefault();
      router.prefetch(target.pathname);
      pushRoute(`${target.pathname}${target.search}${target.hash}`, link.matches("[data-mobile-destination], [data-returns]"));
    };

    const onRouteRequest = (event: Event) => {
      const href = (event as CustomEvent<string>).detail;
      if (typeof href !== "string") return;
      event.preventDefault();
      pushRoute(href);
    };

    // Leaving with the browser's own buttons: "forward" comes back here. Without this event it is a plain change.
    const onNavigate = (event: Event) => {
      const { navigationType, destination } = event as NavigateEvent;
      if (navigationType === "traverse" && destination.sameDocument && new URL(destination.url).pathname !== activePath.current) leaveScrollTo("motion-runtime");
    };

    let replaying = false;
    const onHistory = (event: Event) => {
      if (replaying) return;
      const from = activePath.current;
      const to = window.location.pathname;
      const enters = expect(null)?.enters;
      historyNavigation.current = true;
      leave(from, to);
      // A swipe back already is a transition, the browser's own. And a page that is just coming
      // in would take the address the browser went back to, so Next.js gets the event at once.
      const swiped = (event as CustomEvent<boolean | undefined>).detail;
      if (!scrollsHere() || from === to || swiped || enters || !canPlay()) { holdNoPage(); return; }
      // Next.js draws the new page when the event comes a second time. That has to be
      // later: inside the first one React draws a page in one piece, and twice if it is held.
      event.preventDefault();
      changePage(currentUrl(), () => {
        replaying = true;
        window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
        replaying = false;
      }, { later: true });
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

    places.current = storedPlaces();
    // Someone was quicker than this file: they came back to a page that nobody has scrolled.
    if (scrollsHere()) {
      const place = places.current.get(activePath.current);
      if (place) returnTo(place);
      leaveScrollTo("browser");
    }

    window.addEventListener("unhandledrejection", onUnhandledRejection, true);
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("click", onNavigation, true);
    window.addEventListener("portfolio:route-request", onRouteRequest);
    window.addEventListener("portfolio:history", onHistory);
    const { navigation: browserNavigation } = window as Window & { navigation?: EventTarget };
    browserNavigation?.addEventListener("navigate", onNavigate);
    return () => {
      window.removeEventListener("unhandledrejection", onUnhandledRejection, true);
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("click", onNavigation, true);
      window.removeEventListener("portfolio:route-request", onRouteRequest);
      window.removeEventListener("portfolio:history", onHistory);
      browserNavigation?.removeEventListener("navigate", onNavigate);
      onItsWay.current?.stop();
      onItsWay.current = null;
      holdNoPage();
      skipActiveViewTransition();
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
      const { default: Lenis } = await import("lenis");
      if (current !== generation) return;
      const instance = new Lenis({ autoRaf: false, smoothWheel: true, stopInertiaOnNavigate: true });
      lenis.current = instance;
      let frame = 0;
      const tick = (time: number) => { instance.raf(time); frame = requestAnimationFrame(tick); };
      frame = requestAnimationFrame(tick);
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
      cleanup = () => { document.removeEventListener("click", onAnchor); cancelAnimationFrame(frame); instance.destroy(); if (lenis.current === instance) lenis.current = null; };
    };
    void setup();
    reduced.addEventListener("change", setup); touch.addEventListener("change", setup);
    return () => { ++generation; cleanup?.(); reduced.removeEventListener("change", setup); touch.removeEventListener("change", setup); };
  }, []);

  useEffect(() => {
    if (initialPath.current === pathname) return;
    initialPath.current = pathname;
    activePath.current = pathname;

    // The new page is in the document: the picture may move again.
    if (onItsWay.current?.path === pathname) {
      onItsWay.current.arrive();
      onItsWay.current = null;
    }

    const restoringHistory = historyNavigation.current;
    historyNavigation.current = false;
    leaveScrollTo("browser");
    const hash = window.location.hash;
    const main = document.getElementById("main-content");
    const heading = main?.querySelector<HTMLElement>("h1") ?? main;
    if (heading && !heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
    if (announcement.current) announcement.current.textContent = interfaceCopy.routeChanged(routeTitle(pathname));

    const place = restoringHistory && places.current.get(pathname);
    const finish = () => {
      if (place) {
        lenis.current?.resize();
        returnTo(place);
        lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
      } else if (hash) {
        let target: HTMLElement | null = null;
        try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { target = null; }
        if (target) {
          target.setAttribute("tabindex", "-1");
          if (lenis.current) lenis.current.scrollTo(target, { offset: -36, immediate: true });
          else target.scrollIntoView();
          target.focus({ preventScroll: true });
        }
      } else if (!restoringHistory) {
        window.scrollTo({ top: 0, behavior: "instant" });
        lenis.current?.scrollTo(0, { immediate: true, force: true });
      }
    };

    // In place in the first frame; the second pass corrects it once sections that
    // were skipped have their real height.
    finish();
    requestAnimationFrame(() => requestAnimationFrame(finish));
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
