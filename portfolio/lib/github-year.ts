import type { CalendarDay, GitHubCalendarData } from "@/lib/github-calendar";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

/** January to December. A month has the same form, and one of five colors, every year. */
const FORMS: readonly MaterialShapeName[] = ["puffy", "gem", "cookie4", "clover4", "cookie6", "sunny", "flower", "cookie7", "clover8", "cookie9", "softBurst", "cookie12"];
export const TONES = 5;

export interface Month {
  /** For example "2026-06". */
  id: string;
  name: string;
  label: string;
  count: number;
  /** The width of its form, compared to that of the busiest month: their areas are in proportion to the counts. */
  share: number;
  form: MaterialShapeName;
  tone: number;
}

const nameOf = (id: string, options: Intl.DateTimeFormatOptions) => new Date(`${id}-01T00:00:00Z`).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

/** The contributions of each month, oldest first. They add up to those of all days. */
export function monthsOf(weeks: GitHubCalendarData["weeks"]): Month[] {
  const counts = new Map<string, number>();
  for (const { date, count } of weeks.flat()) counts.set(date.slice(0, 7), (counts.get(date.slice(0, 7)) ?? 0) + count);
  const all = [...counts];
  // A calendar of 53 weeks begins with the last days of a 13th month.
  if (all.length > 12 && !all[0][1]) all.shift();
  const most = Math.max(1, ...all.map(([, count]) => count));
  return all.map(([id, count]) => {
    const month = Number(id.slice(5)) - 1;
    return { id, name: nameOf(id, { month: "long", year: "numeric" }), label: nameOf(id, { month: "short" }), count, share: Math.sqrt(count / most), form: FORMS[month], tone: month % TONES };
  });
}

/** In hundredths of the room: the largest form there may be, the smallest one, the place of a month without any, and a gap. */
export const ROW = { largest: 20, least: 3.7, empty: 3.3, gap: 0.8 };

/** How large the busiest month can be when all months stand next to each other, in hundredths of the room. */
export function largestInRow(months: readonly Pick<Month, "count" | "share">[]) {
  const width = (largest: number) => months.reduce((sum, { count, share }) => sum + (count ? Math.max(ROW.least, share * largest) : ROW.empty), ROW.gap * (months.length - 1));
  let [low, high] = [ROW.least, ROW.largest];
  if (width(high) <= 100) return high;
  for (let step = 0; step < 20; step++) {
    const middle = (low + high) / 2;
    if (width(middle) <= 100) low = middle; else high = middle;
  }
  return Math.floor(low * 100) / 100;
}

/** Smaller forms for a year in which many months were as busy as the busiest: less than 1 when they need more room than the usual. */
export const crowding = (months: readonly Pick<Month, "share">[]) => Math.min(1, Math.round(Math.sqrt(4.2 / Math.max(1, months.reduce((sum, { share }) => sum + share ** 2, 0))) * 100) / 100);

export const rowOf = ({ date }: Pick<CalendarDay, "date">) => new Date(`${date}T00:00:00Z`).getUTCDay();
