"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { FilterChip } from "@/components/ui/filter-chip";
import { ScrollFade } from "@/components/ui/scroll-fade";
import { homeCopy } from "@/content/profile";
import { getFeaturedProjects } from "@/content/projects";
import { getProjectCategories } from "@/lib/project-catalog";
import { ProjectCarousel } from "./project-carousel";

/** The filter and the carousel it fills. */
export function SelectedProjects() {
  const [activeCategory, setActiveCategory] = useState("all");
  const featured = useMemo(() => getFeaturedProjects(), []);
  const visible = useMemo(() => activeCategory === "all" ? featured : featured.filter(({ category }) => category === activeCategory), [featured, activeCategory]);
  if (!featured.length) return null;
  return (
    <section id="selected-projects" className="projects-section page-width section-space next-frame" data-later="" aria-labelledby="projects-heading">
      <div className="projects-head" data-reveal>
        <h2 id="projects-heading">{homeCopy.projects.title}</h2>
        <Link className="button button-dark button--medium m3-state" href="/projects">{homeCopy.projects.allLabel}<Icon name="arrow-right" /></Link>
      </div>
      <ScrollFade className="home-project-filters" role="group" aria-label="Filter selected projects by category" data-reveal>
        {["all", ...getProjectCategories(featured)].map((category) => (
          <FilterChip key={category} selected={activeCategory === category} onClick={() => setActiveCategory(category)}>
            <span>{category === "all" ? "All Featured" : category}</span>
            <span className="home-filter-count">{category === "all" ? featured.length : featured.filter((project) => project.category === category).length}</span>
          </FilterChip>
        ))}
      </ScrollFade>
      <ProjectCarousel projects={visible} filter={activeCategory} />
    </section>
  );
}
