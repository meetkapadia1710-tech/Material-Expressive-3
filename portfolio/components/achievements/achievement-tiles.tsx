import { Icon, type IconName } from "@/components/icon";
import { FormOutlines } from "@/components/motion/material-form";
import { ColorTile, TileLinks, TileWords, type TileColor } from "@/components/ui/color-tile";
import { achievementsPageCopy as copy } from "@/content/achievements";
import type { Achievement } from "@/content/types";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import styles from "./achievement-tiles.module.css";

export type TileLook = readonly [TileColor, MaterialShapeName];

/**
 * Experience and hackathons as large tiles of color. One on its own is as wide as the page.
 * The entries take turns with the `looks`. No other list on the page may use the same forms,
 * because each form has one outline there.
 */
export function AchievementTiles({ entries, icon, looks }: { entries: readonly Achievement[]; icon: IconName; looks: readonly TileLook[] }) {
  return <>
    <FormOutlines names={looks.slice(0, entries.length).map(([, form]) => form)} />
    <ul className={`tiles ${styles.entries}`} data-whole>
      {entries.map((entry, index) => {
        const [color, form] = looks[index % looks.length];
        const documents = [...entry.documents ?? []];
        if (entry.url && !documents.some(({ url }) => url === entry.url)) documents.push({ label: copy.entryLinkLabel, url: entry.url });
        return (
          <ColorTile key={entry.id} className={entries.length === 1 ? "tile--wide" : ""} color={color} form={form} mark={<Icon name={icon} />}>
            {entry.dateLabel || entry.timeConstraint ? <p className="tile-lead">{entry.dateLabel}{entry.dateLabel && entry.timeConstraint ? <br /> : null}{entry.timeConstraint}</p> : null}
            <h3>{entry.title}</h3>
            {entry.organization ? <p className="tile-sub">{entry.organization}</p> : null}
            {entry.description ? <p>{entry.description}</p> : null}
            <TileWords label={copy.tagsLabel} words={entry.technologies ?? entry.skills ?? []} />
            <TileLinks label={copy.documentsLabel} links={documents} />
          </ColorTile>
        );
      })}
      <li data-whole-end hidden />
    </ul>
  </>;
}
