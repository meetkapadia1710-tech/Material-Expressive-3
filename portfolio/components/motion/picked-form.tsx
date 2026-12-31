"use client";

import { useLayoutEffect, useRef } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { turnBack } from "@/lib/shapes/change-form";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

/** What a choice stands on: a quiet form that becomes one of its own when it is picked. */
export function PickedForm({ rest, form, icon, picked, className }: { rest: MaterialShapeName; form: MaterialShapeName; icon: IconName; picked: boolean; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const now = picked ? form : rest;
  const last = useRef(now);
  useLayoutEffect(() => {
    if (last.current !== now) turnBack(ref.current!, now, last.current);
    last.current = now;
  }, [now]);
  return <MaterialForm ref={ref} name={now} className={className}><Icon name={icon} filled={picked} /></MaterialForm>;
}
