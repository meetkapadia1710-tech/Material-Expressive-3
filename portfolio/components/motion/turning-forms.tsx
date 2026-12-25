"use client";

import { useRef, type ComponentProps } from "react";
import { useTurningForms } from "./use-turning-forms";

/** A list in which the forms of buttons and links turn. What is in it can stay on the server. */
export function TurningForms(props: ComponentProps<"ul">) {
  const list = useRef<HTMLUListElement>(null);
  useTurningForms(list);
  return <ul {...props} ref={list} />;
}
