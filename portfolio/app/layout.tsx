import type { Metadata, Viewport } from "next";
import { themeBootstrapScript, introGateScript } from "@/lib/bootstrap-scripts";
import { getSiteOrigin } from "@/lib/site-url";
import localFont from "next/font/local";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { SiteNavigation } from "@/components/site-navigation";
import { SiteFooter } from "@/components/site-footer";
import { siteCopy } from "@/content/profile";
import { ToastProvider } from "@/components/interface-controls";
import { DeferredMotionRuntime } from "@/components/motion/intro-loader";
import { ProjectTransitionGroup } from "@/components/motion/shared-project-element";
import { RouteTransitionContent } from "@/components/motion/route-transition-content";
import { IntroArt } from "@/components/motion/intro-art";
import { AppShellClientControls } from "@/components/shell/app-shell-controls";
import { extractCommandCodingItems, getCodingStats } from "@/lib/coding-stats";

export const revalidate = 3600;

const displayFont = localFont({ src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2", variable: "--font-display-local", display: "swap", weight: "200 800" });
const bodyFont = localFont({ src: "../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2", variable: "--font-body-local", display: "swap", weight: "100 1000" });

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: { default: siteCopy.metadata.title, template: `%s · ${siteCopy.metadata.title}` },
  description: siteCopy.metadata.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const codingStats = await getCodingStats();
  const codingEntries = extractCommandCodingItems(codingStats);

  // The head bootstrap owns the shell's session-dependent initial inert attribute.
  return <html suppressHydrationWarning lang="en" data-color-palette="default" className={`${displayFont.variable} ${bodyFont.variable}`}>
    <head>
      <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      <script dangerouslySetInnerHTML={{ __html: introGateScript }} />
    </head>
    <body suppressHydrationWarning><ProjectTransitionGroup><ToastProvider><DeferredMotionRuntime /><IntroArt /><div id="portfolio-app" suppressHydrationWarning><a href="#main-content" className="skip-link">{siteCopy.skipLink}</a><div className="site-shell"><SiteNavigation codingEntries={codingEntries} /><main id="main-content" tabIndex={-1} suppressHydrationWarning><RouteTransitionContent>{children}</RouteTransitionContent></main><SiteFooter /></div><AppShellClientControls /></div></ToastProvider></ProjectTransitionGroup></body>
  </html>;
}
