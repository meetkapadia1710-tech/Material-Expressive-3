"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { interfaceCopy } from "@/content/interface";
import { useDialogSource } from "@/lib/grow-from-source";
import { useIdlePreload } from "@/lib/use-idle-preload";

const loadWindow = () => import("./color-window");
const ColorWindow = lazy(loadWindow);

/** The button for the colors, and their window. On small windows a row in the More sheet opens it. */
export function ColorControl() {
  const [requested, setRequested] = useState(false);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const source = useDialogSource();
  const preload = useIdlePreload(loadWindow);
  const show = useCallback((pressed?: Element | null) => {
    source.from(pressed ?? trigger.current, trigger.current);
    setRequested(true);
    setOpen(true);
  }, [source]);
  useEffect(() => {
    const onRequest = (event: Event) => show((event as CustomEvent<HTMLElement>).detail);
    window.addEventListener("portfolio:open-colors", onRequest);
    return () => window.removeEventListener("portfolio:open-colors", onRequest);
  }, [show]);
  const { label } = interfaceCopy.colors;
  return <>
    {/* Without room for the button it is hidden. The window is not. */}
    <div className="header-palette"><button ref={trigger} type="button" className="m3-icon-button m3-icon-button--tonal" aria-label={label} data-tooltip={label} aria-haspopup="dialog" onPointerEnter={preload} onFocus={preload} onClick={(event) => {
      event.currentTarget.focus({ preventScroll: true });
      show();
    }}>
      <Icon name="palette" />
    </button></div>
    {requested ? <Suspense fallback={null}><ColorWindow open={open} source={source} onDismiss={() => setOpen(false)} /></Suspense> : null}
  </>;
}
