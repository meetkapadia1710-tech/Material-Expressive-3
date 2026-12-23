"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
} from "react";

export interface ScrollFadeState {
  overflow: boolean;
  fadeStart: boolean;
  fadeEnd: boolean;
}

export interface ScrollFadeOptions {
  hideScrollbar?: boolean;
  keyboardScrollStep?: number;
  immediate?: boolean;
}

const EDGE_THRESHOLD_PX = 2;

export function computeScrollFadeState(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
): ScrollFadeState {
  const maxScroll = scrollWidth - clientWidth;
  if (!Number.isFinite(maxScroll) || maxScroll <= EDGE_THRESHOLD_PX) {
    return { overflow: false, fadeStart: false, fadeEnd: false };
  }
  const normalizedLeft = Math.max(0, scrollLeft);
  return {
    overflow: true,
    fadeStart: normalizedLeft > EDGE_THRESHOLD_PX,
    fadeEnd: normalizedLeft < maxScroll - EDGE_THRESHOLD_PX,
  };
}

export function refreshScrollFade(element: HTMLElement | null): ScrollFadeState {
  if (!element) {
    return { overflow: false, fadeStart: false, fadeEnd: false };
  }
  const state = computeScrollFadeState(
    element.scrollLeft,
    element.scrollWidth,
    element.clientWidth,
  );
  element.dataset.scrollOverflow = state.overflow ? "true" : "false";
  element.dataset.fadeStart = state.fadeStart ? "true" : "false";
  element.dataset.fadeEnd = state.fadeEnd ? "true" : "false";
  return state;
}

export function observeScrollFade(
  element: HTMLElement,
  options: ScrollFadeOptions = {},
): () => void {
  const { hideScrollbar = true, keyboardScrollStep = 84, immediate = false } = options;

  element.setAttribute("data-scroll-region", "");
  element.dataset.scrollFade = "true";
  element.dataset.hideScrollbar = hideScrollbar ? "true" : "false";
  element.dataset.scrollOverflow ??= "false";
  element.dataset.fadeStart ??= "false";
  element.dataset.fadeEnd ??= "false";

  let active = immediate;
  let rafId = 0;
  let resizeObserver: ResizeObserver | null = null;
  let mutationObserver: MutationObserver | null = null;
  let intersectionObserver: IntersectionObserver | null = null;

  const scheduleUpdate = () => {
    if (!active || rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      refreshScrollFade(element);
    });
  };

  const observeChildren = () => {
    if (!resizeObserver) return;
    Array.from(element.children).forEach((child) => {
      if (child instanceof HTMLElement) resizeObserver?.observe(child);
    });
  };

  const activate = () => {
    if (active) {
      scheduleUpdate();
      return;
    }
    active = true;
    scheduleUpdate();
    if (typeof ResizeObserver !== "undefined" && !resizeObserver) {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(element);
      observeChildren();
    }
    if (typeof MutationObserver !== "undefined" && !mutationObserver) {
      mutationObserver = new MutationObserver(() => {
        observeChildren();
        scheduleUpdate();
      });
      mutationObserver.observe(element, { childList: true });
    }
  };

  const onScroll = () => {
    active = true;
    scheduleUpdate();
  };

  const onFocusIn = (event: FocusEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target || target === element || !element.contains(target)) return;
    target.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    active = true;
    scheduleUpdate();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    // Allow native or explicit roving controls inside the scroller to handle their own arrow keys.
    if (event.target !== element) return;
    const state = refreshScrollFade(element);
    if (!state.overflow) return;
    let nextLeft: number | null = null;
    if (event.key === "ArrowRight") nextLeft = element.scrollLeft + keyboardScrollStep;
    else if (event.key === "ArrowLeft") nextLeft = element.scrollLeft - keyboardScrollStep;
    else if (event.key === "Home") nextLeft = 0;
    else if (event.key === "End") nextLeft = element.scrollWidth - element.clientWidth;
    if (nextLeft === null) return;
    event.preventDefault();
    element.scrollTo?.({ left: nextLeft, behavior: "auto" });
    if (typeof element.scrollTo !== "function") {
      element.scrollLeft = nextLeft;
    }
    refreshScrollFade(element);
  };

  if (!immediate && typeof IntersectionObserver !== "undefined") {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          intersectionObserver?.disconnect();
          intersectionObserver = null;
          activate();
        }
      },
      { rootMargin: "250px 0px" },
    );
    intersectionObserver.observe(element);
  } else {
    activate();
  }

  element.addEventListener("scroll", onScroll, { passive: true });
  element.addEventListener("focusin", onFocusIn);
  element.addEventListener("keydown", onKeyDown);
  window.addEventListener("resize", scheduleUpdate, { passive: true });

  return () => {
    cancelAnimationFrame(rafId);
    intersectionObserver?.disconnect();
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    element.removeEventListener("scroll", onScroll);
    element.removeEventListener("focusin", onFocusIn);
    element.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", scheduleUpdate);
  };
}

export function useScrollFadeRef<T extends HTMLElement>(
  externalRef?: RefObject<T | null>,
  options: ScrollFadeOptions = {},
) {
  const internalRef = useRef<T | null>(null);
  const { hideScrollbar = true, keyboardScrollStep = 84, immediate = false } = options;

  const setRef = useCallback(
    (node: T | null) => {
      internalRef.current = node;
      if (externalRef && "current" in externalRef) {
        (externalRef as MutableRefObject<T | null>).current = node;
      }
    },
    [externalRef],
  );

  useEffect(() => {
    const el = externalRef?.current ?? internalRef.current;
    if (!el) return;
    return observeScrollFade(el, { hideScrollbar, keyboardScrollStep, immediate });
  }, [externalRef, hideScrollbar, keyboardScrollStep, immediate]);

  return setRef;
}

type ScrollFadeOwnProps<T extends ElementType> = {
  as?: T;
  hideScrollbar?: boolean;
  keyboardScrollStep?: number;
  immediate?: boolean;
  children?: ReactNode;
};

export type ScrollFadeProps<T extends ElementType = "div"> = ScrollFadeOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof ScrollFadeOwnProps<T>>;

export function ScrollFade<T extends ElementType = "div">({
  as,
  hideScrollbar = true,
  keyboardScrollStep = 84,
  immediate = false,
  children,
  ...rest
}: ScrollFadeProps<T>) {
  const Tag = (as ?? "div") as ElementType;
  const setRef = useScrollFadeRef<HTMLElement>(undefined, {
    hideScrollbar,
    keyboardScrollStep,
    immediate,
  });

  // The fade attributes are in the server HTML because they carry the padding:
  // adding them after hydration would move everything below.
  return (
    <Tag ref={setRef} data-scroll-region="" data-scroll-fade="true" data-hide-scrollbar={hideScrollbar} {...rest}>
      {children}
    </Tag>
  );
}
