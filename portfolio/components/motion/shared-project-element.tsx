"use client";

import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { readMotionBezier, readMotionMilliseconds } from "./motion-tokens";
import { afterIntro } from "@/lib/intro-ready";

const SharedMotionContext = createContext(false);
export const sharedProjectMotionQuery = "(width >= 600px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)";

export function ProjectTransitionGroup({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const query = matchMedia(sharedProjectMotionQuery);
    const update = () => setEnabled(query.matches);
    const cancel = afterIntro(() => {
      update();
      query.addEventListener("change", update);
    });
    return () => {
      cancel?.();
      query.removeEventListener("change", update);
    };
  }, []);
  return <SharedMotionContext.Provider value={enabled}><LayoutGroup id="portfolio-project-transition">{children}</LayoutGroup></SharedMotionContext.Provider>;
}

export function useSharedProjectTransitionEnabled() {
  return useContext(SharedMotionContext);
}

export type ProjectTransitionScope = "home" | "catalog" | "detail";

export function sharedProjectLayoutId(scope: ProjectTransitionScope, slug: string, element: "container" | "shape" | "title", enabled: boolean) {
  const namespace = scope === "detail" && typeof document !== "undefined" ? document.documentElement.dataset.projectOrigin : scope === "detail" ? null : scope;
  return enabled && namespace ? `portfolio-project-${slug}-${element}-${namespace}` : undefined;
}

type SharedProjectElementProps = {
  slug: string;
  scope: ProjectTransitionScope;
  element: "container" | "shape" | "title";
  as?: "div" | "article" | "span";
  className?: string;
  style?: CSSProperties;
  hidden?: boolean;
  /** For an item that something else moves: only a page change animates it here. */
  "data-motion-item"?: true;
  "data-project-accent"?: string;
  /** Rises in on scroll. See M3E_MOTION.md. */
  "data-reveal"?: true;
  ariaHidden?: boolean;
  children: ReactNode;
};

export function SharedProjectElement({ slug, scope, element, as = "div", ariaHidden, children, ...rest }: SharedProjectElementProps) {
  const enabled = useSharedProjectTransitionEnabled();
  const attributes = { ...rest, "aria-hidden": ariaHidden || undefined };
  const layoutId = sharedProjectLayoutId(scope, slug, element, enabled);
  // A page that was opened directly has nothing to share. Staying plain means its
  // content is not built a second time once motion is ready.
  if (!layoutId) {
    const Element = as;
    return <Element {...attributes}>{children}</Element>;
  }
  const sharedProps = {
    ...attributes,
    layoutId,
    // A constant: without it every render of the list would start this animation too.
    layoutDependency: scope === "catalog" ? 0 : undefined,
    transition: {
      layout: {
        duration: readMotionMilliseconds("--motion-duration-card", 400) / 1000,
        ease: readMotionBezier("--motion-project-spatial-easing", [0.38, 1.21, 0.22, 1]),
      },
    },
  };
  if (as === "span") return <motion.span {...sharedProps}>{children}</motion.span>;
  if (as === "article") return <motion.article {...sharedProps}>{children}</motion.article>;
  return <motion.div {...sharedProps}>{children}</motion.div>;
}
