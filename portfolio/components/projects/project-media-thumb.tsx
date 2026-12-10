import Image from "next/image";
import type { ProjectMedia } from "@/content/types";

export function ProjectMediaThumb({
  media,
  sizes,
  priority = false,
  className = "",
}: {
  media: ProjectMedia;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const isMobile = media.viewport === "mobile";
  const width = media.width ?? (isMobile ? 640 : 1280);
  const height = media.height ?? (isMobile ? 1385 : 800);

  return (
    <Image
      src={media.src}
      alt={media.alt}
      width={width}
      height={height}
      sizes={sizes}
      unoptimized
      decoding="async"
      placeholder={media.blurDataURL ? "blur" : "empty"}
      blurDataURL={media.blurDataURL ?? undefined}
      priority={priority}
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
      className={className}
    />
  );
}
