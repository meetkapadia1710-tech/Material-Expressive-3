import type { SkillCategory } from "@/content/types";
import type { MaterialShapeName } from "./shapes/material-shapes";

/** Which groups share a row, so that all rows are about as long. */
const rows: readonly (readonly string[])[] = [["languages", "databases"], ["frontend", "tools"], ["backend", "ai-ml"]];

/** What lies between the names, in turn. None of them is on Home already: every outline has its own id there. */
export const TOOL_FORMS = ["flower", "cookie7", "sunny", "clover4", "gem", "puffy", "cookie6"] as const satisfies readonly MaterialShapeName[];

export interface Tool { name: string; form: MaterialShapeName }

/** The tools Meet works with, for the moving rows on Home. Topics that are only studied are not tools. */
export function toolRows(categories: readonly SkillCategory[]): Tool[][] {
  let place = 0;
  return rows.map((ids) => ids.flatMap((id) => categories.find((category) => category.id === id)?.items ?? [])
    .filter(({ practice }) => practice === "hands-on")
    .map(({ name }) => ({ name: name.replace(/ integration$/, ""), form: TOOL_FORMS[place++ % TOOL_FORMS.length] })))
    .filter((row) => row.length);
}
