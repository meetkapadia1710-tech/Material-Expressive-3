"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { turnBack } from "@/lib/shapes/change-form";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

/** A form that turns into the next one whenever `now` changes, from what is on the screen. */
export function FormNow({ now, className, children }: { now: MaterialShapeName; className: string; children?: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(now);
  useLayoutEffect(() => {
    if (last.current !== now) turnBack(ref.current!, now, last.current);
    last.current = now;
  }, [now]);
  return <MaterialForm ref={ref} name={now} className={className}>{children}</MaterialForm>;
}

/** What a choice stands on: a quiet form that becomes one of its own when it is picked. */
export function PickedForm({ rest, form, icon, picked, className }: { rest: MaterialShapeName; form: MaterialShapeName; icon: IconName; picked: boolean; className: string }) {
  return <FormNow now={picked ? form : rest} className={className}><Icon name={icon} filled={picked} /></FormNow>;
}
