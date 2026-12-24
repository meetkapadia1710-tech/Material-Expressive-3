import { Stage, type StagePage } from "./stage";
import type { IconName } from "@/components/icon";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";

/** The top of a page: its title and one line of text on the page's own color. */
export function PageHeader({ title, text, ...stage }: {
  page: StagePage;
  title: string;
  text?: string | null;
  icon: IconName;
  form: MaterialShapeName;
  change: MaterialShapeName;
}) {
  return (
    <Stage as="header" {...stage}>
      <h1>{title}</h1>
      {text ? <p>{text}</p> : null}
    </Stage>
  );
}
