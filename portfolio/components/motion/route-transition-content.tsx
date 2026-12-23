"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { adoptLateFonts } from "@/lib/late-fonts";
import { HeldPage } from "./held-page";
import type { RouteIntent } from "./motion-runtime";
import { playMotion } from "./motion-tokens";

export function RouteTransitionContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const surface = useRef<HTMLDivElement>(null);
  const direction = useRef<RouteIntent["direction"]>(1);
  const drawnPath = useRef(pathname);

  useLayoutEffect(() => {
    if (drawnPath.current === pathname) return;
    drawnPath.current = pathname;
    adoptLateFonts();
    // motion-runtime.tsx moves the pages with view transitions. Older browsers only see the new one come in.
    const page = surface.current;
    if (!page || (document as Partial<Document>).startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    playMotion(page, { translate: [`${direction.current * 12}px 0`, "0 0"] }, "--m3-spatial-default");
    playMotion(page, { opacity: [0, 1] }, "--m3-effects-default");
  }, [pathname]);

  useEffect(() => {
    setReady(true);
    const onIntent = (event: Event) => { direction.current = (event as CustomEvent<RouteIntent>).detail.direction; };
    window.addEventListener("portfolio:route-intent", onIntent);
    return () => window.removeEventListener("portfolio:route-intent", onIntent);
  }, []);

  return <div className="route-transition-stack" data-route-ready={ready}>
    <div className="route-transition-surface" ref={surface}>{children}</div>
    <HeldPage path={pathname} />
  </div>;
}

/** New on every page. What stays while the page changes counts as something that jumped (CLS), even if nobody has seen it, like the footer. */
export function PerPage({ children }: { children: ReactNode }) {
  return <Fragment key={usePathname()}>{children}</Fragment>;
}
