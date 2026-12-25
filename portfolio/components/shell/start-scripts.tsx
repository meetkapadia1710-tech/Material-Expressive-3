"use client";

import { historyScript, introGateScript, themeBootstrapScript } from "@/lib/bootstrap-scripts";
import { lateFontsScript } from "@/lib/late-fonts";

/** They run before React does. The build leaves their text out of what the browser loads. */
const scripts = typeof window === "undefined" ? [themeBootstrapScript, historyScript, introGateScript, lateFontsScript] : ["", "", "", ""];

/**
 * What runs in the head, before the first paint. A server component would send all of it twice:
 * in the HTML, and once more in the page's data (7 KB, zipped).
 */
export function StartScripts() {
  return scripts.map((script, index) => <script key={index} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: script }} />);
}
