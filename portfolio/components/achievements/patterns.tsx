import { ColorTile, type TileColor } from "@/components/ui/color-tile";
import { achievementsPageCopy as copy, type LeetCodePatternItem } from "@/content/achievements";
import styles from "./achievement-tiles.module.css";

const COLORS: readonly TileColor[] = ["primary", "secondary", "tertiary-soft", "primary-soft"];

export function Patterns({ patterns }: { patterns: readonly LeetCodePatternItem[] }) {
  return (
    <div className={styles.patterns}>
      <h3>{copy.patternsTitle}</h3>
      <ul className="tiles">
        {patterns.map((pattern, index) => (
          <ColorTile key={pattern.title} color={COLORS[index % COLORS.length]}>
            <h4>{pattern.title}</h4>
            <p>{pattern.subtitle}</p>
            <p>{pattern.tag}</p>
          </ColorTile>
        ))}
      </ul>
    </div>
  );
}
