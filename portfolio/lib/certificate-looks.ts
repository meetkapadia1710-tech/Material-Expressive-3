import type { Achievement } from "@/content/types";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

export interface Certificate extends Achievement {
  year: string | null;
  /** The form of its badge, and the one it turns into under a mouse or a finger. */
  form: MaterialShapeName;
  change: MaterialShapeName;
  tone: number;
}

const FORMS: readonly (readonly [MaterialShapeName, MaterialShapeName])[] = [["cookie12", "softBurst"], ["flower", "clover8"], ["clover4", "cookie4"], ["sunny", "cookie7"]];

/** Every certificate as a badge: they take turns with four forms and four colors. */
export const certificatesOf = (entries: readonly Achievement[]): Certificate[] => entries.map((entry, index) => {
  const [form, change] = FORMS[index % FORMS.length];
  return { ...entry, year: (entry.dateLabel ?? entry.startDate)?.match(/\d{4}/)?.[0] ?? null, form, change, tone: index % FORMS.length };
});
