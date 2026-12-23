import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { getPublicProjects, hasProjectDetails } from "./content/projects";
import { historyScript, introGateScript, themeBootstrapScript } from "./lib/bootstrap-scripts";
import { lateFontsScript } from "./lib/late-fonts";

const scriptHash = (script: string) => `'sha256-${createHash("sha256").update(script).digest("base64")}'`;
// The browser reads every line ending as \n before it hashes a script.
const offlineScript = readFileSync("public/offline.html", "utf8").replaceAll("\r\n", "\n").match(/<script>([\s\S]*)<\/script>/)?.[1] ?? "";
// Report-only until Next's per-page inline hydration payloads can be authorized
// without sacrificing static rendering. The application bootstrap hashes are stable.
const reportOnlyCsp = [
  "default-src 'self'",
  `script-src 'self' ${scriptHash(themeBootstrapScript)} ${scriptHash(historyScript)} ${scriptHash(introGateScript)} ${scriptHash(lateFontsScript)} ${scriptHash(offlineScript)}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://raw.githubusercontent.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Ideas with nothing but a name have no page. Not permanent: one gets its page as soon as there is more to say.
  async redirects() {
    return getPublicProjects().filter((project) => !hasProjectDetails(project)).map(({ slug }) => ({ source: `/projects/${slug}`, destination: "/projects", permanent: false }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy-Report-Only", value: reportOnlyCsp },
        ],
      },
      {
        // The pictures only. With `*` it matched the page above them too.
        source: "/projects/:slug/:file+",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 480, 640, 780, 960, 1280, 1440],
    remotePatterns: [new URL("https://raw.githubusercontent.com/meetkapadia1710-tech/**")],
  },
};
export default nextConfig;
