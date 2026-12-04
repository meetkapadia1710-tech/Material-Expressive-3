const DEFAULT_SITE_ORIGIN = "https://meet-material-portfolio.vercel.app";

/** Public canonical origin, fixed at build time for statically rendered pages. */
export function getSiteOrigin(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value) return DEFAULT_SITE_ORIGIN;
  try {
    const url = new URL(value);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return url.origin;
  } catch { /* Invalid settings fall back to the confirmed production origin. */ }
  return DEFAULT_SITE_ORIGIN;
}
