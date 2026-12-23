import Image from "next/image";
import type { ProjectMedia } from "@/content/types";

export function ProjectMediaThumb({
  media,
  sizes,
  priority = false,
  eager = false,
  className = "",
}: {
  media: ProjectMedia;
  sizes: string;
  priority?: boolean;
  eager?: boolean;
  className?: string;
}) {
  const isMobile = media.viewport === "mobile";
  const width = media.width ?? (isMobile ? 640 : 1280);
  const height = media.height ?? (isMobile ? 1385 : 800);
  const widths = isMobile ? [390, 780] : [480, 960, 1440];
  const local = media.src.startsWith("/projects/") && media.src.endsWith(".webp");
  const image = (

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
      fetchPriority={priority ? "high" : "auto"}
      loading={priority || eager ? "eager" : "lazy"}
      className={className}
    />
  );
  if (!local) return image;
  const base = media.src.slice(0, -5);
  return (
    <picture style={{ display: "contents" }}>
      {["avif", "webp"].map((format) => (
        <source key={format} type={`image/${format}`} sizes={sizes}
          srcSet={widths.map((candidate) => `${base}-${candidate}w.${format} ${candidate}w`).join(", ")} />
      ))}
      {image}
    </picture>
  );
}
