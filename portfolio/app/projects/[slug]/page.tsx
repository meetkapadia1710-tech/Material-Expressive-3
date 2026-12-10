import { notFound } from "next/navigation";
import { profile } from "@/content/profile";
import { getProjectBySlug, getPublicProjects } from "@/content/projects";
import { getAdjacentProjects, getProjectDetailContent } from "@/lib/project-detail";
import { getSiteOrigin } from "@/lib/site-url";
import { ProjectDetail } from "@/components/projects/project-detail";
import styles from "@/components/projects/project-detail.module.css";

// Generate only known public slugs; unknown and review-only slugs are 404s.
export const dynamicParams = false;

export function generateStaticParams() { return getPublicProjects().map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  return { title: project.name, alternates: { canonical: `/projects/${project.slug}` }, ...(project.tagline?.trim() ? { description: project.tagline.trim() } : {}) };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();
  const { previous, next } = getAdjacentProjects(slug);
  const content = getProjectDetailContent(project);
  const origin = getSiteOrigin();
  const externalUrls = [
    ...content.liveLinks.map((link) => link.url),
    ...(content.repoUrl ? [content.repoUrl] : []),
  ];
  const primaryImage = content.media.find((item) => item.kind === "image")?.src;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: content.overview ?? project.name,
    url: `${origin}/projects/${project.slug}`,
    ...(externalUrls.length ? { sameAs: externalUrls } : {}),
    ...(primaryImage ? { image: primaryImage.startsWith("/") ? `${origin}${primaryImage}` : primaryImage } : {}),
    ...(content.stack.length ? { keywords: content.stack.join(", ") } : {}),
    author: {
      "@type": "Person",
      name: profile.name,
      url: origin,
      homeLocation: {
        "@type": "Place",
        name: profile.location.label,
      },
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ProjectDetail project={project} previous={previous} next={next} className={styles.page} />
    </>
  );
}
