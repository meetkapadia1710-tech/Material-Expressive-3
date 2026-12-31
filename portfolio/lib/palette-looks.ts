import { interfaceCopy } from "@/content/interface";
import type { MaterialShapeName } from "./shapes/material-shapes";

interface PaletteLook {
  label: string;
  /** Null is the page's own palette. */
  seed: string | null;
  /** The strong color and the light one of the palette. In the dark they change places. */
  outer: string;
  inner: string;
  form: MaterialShapeName;
  /** The form inside. */
  heart: MaterialShapeName;
}

const forms: readonly (readonly [MaterialShapeName, MaterialShapeName])[] = [["clover4", "flower"], ["sunny", "gem"], ["flower", "cookie9"], ["gem", "clover4"]];

/** What the window for the colors shows of each palette. */
export const paletteLooks: readonly PaletteLook[] = [
  { label: interfaceCopy.colors.default, seed: null, outer: "var(--picker-default-violet)", inner: "var(--picker-default-lime)", form: "cookie9", heart: "sunny" },
  ...interfaceCopy.colors.presets.map(({ label, seed, tint }, index) => ({ label, seed, outer: seed, inner: tint, form: forms[index % forms.length][0], heart: forms[index % forms.length][1] })),
];
export const PHOTO_FORM: MaterialShapeName = "softBurst";
