import type { CSSProperties, Ref } from "react";
import { shapePath, type MaterialShapeName } from "@/lib/shapes/material-shapes";

/**
 * The exact outlines behind `<MaterialForm>`: one for each form on the page. Keep it in a server
 * component, then nobody's browser has to work them out. `size` is about how large they are shown.
 */
export function FormOutlines({ names, size = 400 }: { names: Iterable<MaterialShapeName>; size?: number }) {
  return (
    <svg className="form-outlines" width="0" height="0" aria-hidden="true" focusable="false">
      {[...new Set(names)].map((name) => (
        <clipPath key={name} id={`form-${name}`} clipPathUnits="objectBoundingBox"><path transform={`scale(${1 / size})`} d={shapePath(name, size)} /></clipPath>
      ))}
    </svg>
  );
}

/** A surface cut to one of Material's forms. lib/shapes/change-form.ts turns it into others, use-turning-forms.ts into `change`. */
export function MaterialForm({ name, change, className, ref }: { name: MaterialShapeName; change?: MaterialShapeName; className?: string; ref?: Ref<HTMLSpanElement> }) {
  return <span ref={ref} className={className} data-form={name} data-change={change} style={{ clipPath: `url(#form-${name})` } as CSSProperties} />;
}
