import type { IconName } from "@/components/icon";

/** The icon for a document or a link, from what it is called. */
export function documentIcon(label: string): IconName {
  if (/github|repo|code/i.test(label)) return "github";
  if (/case.study|project|demo/i.test(label)) return "layers";
  return /verify/i.test(label) ? "shield" : "file";
}
