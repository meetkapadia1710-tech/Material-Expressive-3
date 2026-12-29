import type { CSSProperties } from "react";
import { ProjectPicture } from "@/components/projects/project-pictures";
import { projectDetailCopy as copy } from "@/content/projects";
import type { ProjectMedia } from "@/content/types";
import styles from "./project-gallery.module.css";

/** A photo's label repeats its description, so it is not a name to show. */
const nameOf = (item: ProjectMedia) => item.label && item.label !== item.alt ? item.label : null;
const isMobile = (item: ProjectMedia) => item.viewport === "mobile";
const ratioOf = (item: ProjectMedia) => (item.width ?? (isMobile(item) ? 390 : 1440)) / (item.height ?? (isMobile(item) ? 844 : 900));

export function groupPictures(media: readonly ProjectMedia[]) {
  const groups: { name: string | null; items: ProjectMedia[] }[] = [];
  for (const item of media) {
    if (item.kind !== "image") continue;
    const name = nameOf(item);
    const last = groups.at(-1);
    if (last && last.name === name) last.items.push(item);
    else groups.push({ name, items: [item] });
  }
  return groups;
}

/** Desktop and mobile shots side by side at one height, in plain frames. */
export function ProjectGallery({ media }: { media: readonly ProjectMedia[] }) {
  const groups = groupPictures(media);
  return (
    <div className={styles.gallery}>
      {groups.map((group) => (
        <div key={group.items[0].src} className={styles.group}>
          {groups.length > 1 && group.name ? <h3>{group.name}</h3> : null}
          <div className={styles.row}>
            {group.items.map((item) => {
              const view = isMobile(item) ? copy.mobile : copy.desktop;
              const name = nameOf(item);
              return (
                <figure key={item.src} data-view={isMobile(item) ? "mobile" : "desktop"} style={{ "--ratio": ratioOf(item) } as CSSProperties}>
                  <ProjectPicture media={item} label={name ? `${name}, ${view.toLowerCase()}` : item.alt} sizes={isMobile(item) ? "(width < 600px) 240px, 300px" : "(width < 600px) calc(100vw - 32px), min(76vw, 950px)"} />
                  {name || item.caption ? <figcaption>{item.caption ?? view}</figcaption> : null}
                </figure>
              );
            })}
          </div>
        </div>
      ))}
      {media.filter((item) => item.kind === "video").map((item) => (
        <figure key={item.src} className={styles.video}>
          <video controls preload="metadata" aria-label={item.alt || undefined}>
            <source src={item.src} />
            <a href={item.src}>{copy.videoFallback}</a>
          </video>
          {item.alt ? <figcaption>{item.alt}</figcaption> : null}
        </figure>
      ))}
    </div>
  );
}
