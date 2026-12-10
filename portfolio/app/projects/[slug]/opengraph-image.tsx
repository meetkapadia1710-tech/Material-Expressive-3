import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { renderOgImage } from "@/components/shell/og-image-template";
import { getProjectBySlug, getPublicProjects } from "@/content/projects";
import { getPrimaryDesktopMedia } from "@/lib/project-media";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getPublicProjects().map(({ slug }) => ({ slug }));
}

async function resolveProjectOgThumbnail(src: string | undefined): Promise<string | null> {
  if (!src?.startsWith("/")) return null;
  const filePath = path.join(process.cwd(), "public", src.replace(/^\/+/, ""));
  if (!existsSync(filePath)) return null;
  try {
    const pngBuffer = await sharp(filePath)
      .resize({ width: 420, height: 264, fit: "cover", position: "top" })
      .png({ quality: 85 })
      .toBuffer();
    return `data:image/png;base64,${pngBuffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const desktopMedia = project ? getPrimaryDesktopMedia(project) : null;
  const imageDataUri = await resolveProjectOgThumbnail(desktopMedia?.src ?? undefined);

  return renderOgImage({
    title: project?.name ?? "Project Case Study",
    subtitle: project?.tagline ?? "Detailed engineering breakdown and system architecture.",
    eyebrow: project?.category ?? "Engineering Build",
    badge: project?.status ? `Status: ${project.status}` : "Meet Kapadia Portfolio",
    stack: project?.stack?.slice(0, 5) ?? ["TypeScript", "Full-Stack"],
    imageDataUri,
  });
}

