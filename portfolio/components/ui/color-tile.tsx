import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/icon";
import { MaterialForm } from "@/components/motion/material-form";
import { achievementsPageCopy } from "@/content/achievements";
import { documentIcon } from "@/lib/document-icon";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

/** Every color is a pair of its own in all palettes: the tile and what lies on it (styles/tiles.css). */
export type TileColor = "primary" | "secondary" | "tertiary" | "primary-soft" | "tertiary-soft";

/**
 * An item of a list as a large tile of color. With `form` it has one of Material's forms in its corner,
 * or inside it with `inside`, and `mark` stands on that. The page needs the `<FormOutlines>` for it.
 */
export function ColorTile({ color, form, mark, inside, className = "", children, ...item }: Omit<ComponentProps<"li">, "color"> & {
  color: TileColor;
  form?: MaterialShapeName;
  /** An icon, or a number and its label. */
  mark?: ReactNode;
  inside?: boolean;
}) {
  return (
    <li {...item} className={`tile ${className}`.trim()} data-tile={color} data-form-place={form ? (inside ? "inside" : "corner") : undefined} data-reveal>
      {form ? <div className="tile-art"><MaterialForm className="tile-form" name={form} aria-hidden="true" />{mark}</div> : null}
      {children}
    </li>
  );
}

/** Names that were a row of labels, as one line of words. */
export function TileWords({ label, words }: { label: string; words: readonly string[] }) {
  return words.length ? <p className="tile-words"><span className="sr-only">{label}: </span>{words.join(", ")}</p> : null;
}

/** Documents and links. What can be opened is a button, the rest is only named, with `note` below it. */
export function TileLinks({ label, links, note }: { label: string; links: readonly { label: string; url: string | null }[]; note?: string }) {
  if (!links.length) return null;
  return (
    <ul className="tile-links" aria-label={label}>
      {links.map(({ label, url }) => {
        const icon = <Icon name={documentIcon(label)} />;
        if (!url) return <li key={label}>{icon}<span>{label}{note ? <small>{note}</small> : null}</span></li>;
        const external = /^https?:/.test(url);
        return (
          <li key={label}>
            <a className="button button-tonal button--medium m3-state" href={url} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
              {icon}<span>{label}{external ? <span className="sr-only">, {achievementsPageCopy.newTab}</span> : null}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Names in large type, with a dot between them. */
export function WordFlow({ words, ...list }: { words: readonly string[] } & Omit<ComponentProps<"ul">, "children">) {
  return <ul {...list} className="word-flow">{words.map((word) => <li key={word}>{word}</li>)}</ul>;
}
