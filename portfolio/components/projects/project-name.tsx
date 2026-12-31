import { Fragment, type CSSProperties } from "react";
import { fitName, splitName } from "@/lib/name-lines";

/**
 * A name as large as it fits (lib/name-lines.ts). It breaks at other words in a narrow column than in a wide one:
 * `low` and `high` say how high it may get there, in widths of its room. The stylesheet that uses it brings `look`
 * (`name`, `letters`, `other`, `low`, `high`), and chooses which of the two it shows.
 */
export function ProjectName({ name, low: lowest, high: highest, look }: { name: string; low: number; high: number; look: Record<string, string> }) {
  const { main, other } = splitName(name);
  const [low, high] = [fitName(main, lowest), fitName(main, highest)];
  /** After which words a line ends. */
  const ends = ({ lines }: typeof low) => lines.slice(0, -1).reduce<number[]>((last, line) => [...last, (last.at(-1) ?? 0) + line.split(" ").length], []);
  const [lowEnds, highEnds] = [ends(low), ends(high)];
  return (
    <span className={look.name} style={{ "--low": low.size, "--low-lines": low.lines.length, "--high": high.size, "--high-lines": high.lines.length } as CSSProperties}>
      <span className={look.letters}>
        {main.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index ? " " : null}
            {lowEnds.includes(index) ? <br className={look.low} /> : null}
            {highEnds.includes(index) ? <br className={look.high} /> : null}
            {word}
          </Fragment>
        ))}
      </span>
      {other ? <>{" "}<span className={look.other}>{other}</span></> : null}
    </span>
  );
}
