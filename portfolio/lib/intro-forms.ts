import { POSTER_FORMS } from "./home-forms";
import { shapeReach, type MaterialShapeName } from "./shapes/material-shapes";

/** What the form of the loader goes through while it counts to 100. The last one is the form it lands on, on Home's poster. */
export const INTRO_FORMS = ["circle", "clover4", "sunny", POSTER_FORMS[0]] as const satisfies readonly MaterialShapeName[];

const RAYS = 144;

/**
 * How far each form reaches from its middle, in percent, clockwise from the top. All repeat
 * themselves around it, so one part is enough: 71 numbers for four outlines. The script that
 * draws them runs before React (`introGateScript` in bootstrap-scripts.ts). None reaches further than the last.
 */
export function introOutlines() {
  const reaches = INTRO_FORMS.map((name) => shapeReach(name, RAYS).reach);
  const most = Math.max(...reaches[reaches.length - 1]);
  return reaches.map((reach) => {
    const part = Array.from({ length: RAYS }, (_, index) => index + 1)
      .find((length) => RAYS % length === 0 && reach.every((value, ray) => Math.abs(value - reach[ray % length]) < 0.1))!;
    const scale = Math.min(1, most / Math.max(...reach));
    return reach.slice(0, part).map((value) => Math.round(value * scale * 100) / 100);
  });
}
