import type { SkillCategory, SkillItem } from "@/content/types";

export function groupSkillItems(category: SkillCategory) {
  const handsOn: SkillItem[] = [];
  const learningStudy: SkillItem[] = [];
  for (const item of category.items) {
    if (!item.name.trim()) continue;
    const normalized = { ...item, name: item.name.trim() };
    if (item.practice === "hands-on") handsOn.push(normalized);
    else learningStudy.push(normalized);
  }
  return { handsOn, learningStudy };
}

/**
 * How many of twelve columns each group gets. Two share a row, in proportion to how
 * much they hold; a last one on its own takes the whole row.
 */
export function groupColumns(sizes: readonly number[]) {
  const columns: number[] = [];
  for (let index = 0; index < sizes.length; index += 2) {
    const [first, second] = [sizes[index], sizes[index + 1]];
    if (second === undefined) { columns.push(12); continue; }
    const share = Math.min(8, Math.max(4, Math.round((first / (first + second)) * 12)));
    columns.push(share, 12 - share);
  }
  return columns;
}
