import { symbolPaths } from "./icon-paths";

/** The two logos on the site. Google's icons have none, so these are the companies' own. */
const logoPaths = {
  github: "M480 -868c-221 0-400 179-400 400 0 176.800 114.600 326.700 273.500 379.500 20 3.800 27.300-8.600 27.300-19.200 0-9.500-.300-34.700-.500-68-111.300 24.100-134.700-53.700-134.700-53.700-18.200-46.200-44.500-58.500-44.500-58.500-36.200-24.800 2.800-24.300 2.800-24.300 40.200 2.800 61.300 41.200 61.300 41.200 35.700 61.200 93.600 43.500 116.500 33.300 3.600-25.900 13.900-43.500 25.300-53.500-88.800-10-182.200-44.400-182.200-197.700 0-43.700 15.500-79.300 41.200-107.300-4.500-10.100-18-50.800 3.500-105.900 0 0 33.500-10.700 110 41 32-8.900 66-13.300 100-13.500 34 .200 68 4.600 100 13.500 76-51.700 109.500-41 109.500-41 21.500 55.100 8 95.800 4 105.900 25.500 28 41 63.700 41 107.300 0 153.700-93.500 187.500-182.500 197.300 14 12 27 36.500 27 74 0 53.500-.500 96.500-.500 109.500 0 10.500 7 23 27.500 19 160-52.500 274.500-202.500 274.500-379.400 0-221-179-400-400-400z",
  linkedin: "M640-660c132 0 220 92 220 232v288h-150v-272c0-68-36-108-92-108s-98 40-98 108v272H370v-500h146v62c26-46 72-82 124-82zM100-640h150v500H100zM175-880a87 87 0 1 1 0 174 87 87 0 0 1 0-174z",
};

export type IconName = keyof typeof symbolPaths | keyof typeof logoPaths;

const paths: Record<IconName, readonly [plain: string, filled?: string]> = { ...symbolPaths, github: [logoPaths.github], linkedin: [logoPaths.linkedin] };

/** Google's Material Symbols. `filled` is for what is selected and for an icon that stands on a form. */
export function Icon({ name, className, filled = false }: { name: IconName; className?: string; filled?: boolean }) {
  const [plain, full = plain] = paths[name];
  return <svg className={className} width="22" height="22" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true" focusable="false"><path d={filled ? full : plain} /></svg>;
}
