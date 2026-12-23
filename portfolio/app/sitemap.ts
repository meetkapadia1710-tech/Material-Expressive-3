import type { MetadataRoute } from "next";
import { getProjectPages } from "@/content/projects";
import { getSiteOrigin } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteOrigin();
  const routes = ["", "/projects", "/about", "/skills", "/achievements", "/contact", "/resume"];
  const projectRoutes = getProjectPages().map((p) => `/projects/${p.slug}`);

  return [...routes, ...projectRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route.startsWith("/projects/") ? "monthly" : "weekly",
    priority: route === "" ? 1.0 : route === "/resume" ? 0.9 : 0.8,
  }));
}

