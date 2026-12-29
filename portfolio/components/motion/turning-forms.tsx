"use client";

import { useRef, type HTMLAttributes, type Ref } from "react";
import { useTurningForms } from "./use-turning-forms";

/** A list, or a part of the page, in which the forms of buttons and links turn. What is in it can stay on the server. */
export function TurningForms({ as: Tag = "ul", ...props }: HTMLAttributes<HTMLElement> & { as?: "ul" | "nav" | "section" }) {
  const root = useRef<HTMLElement>(null);
  useTurningForms(root);
  return <Tag {...props} ref={root as Ref<never>} />;
}
