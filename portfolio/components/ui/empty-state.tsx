import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";

/** Nothing to show in a list: one shape, one sentence and the way out. A whole page of it is a `<Stage>` (app/not-found.tsx). */
export function EmptyState({ icon, title, text, as: Heading = "h2", children }: {
  icon: IconName;
  title: string;
  text: string;
  as?: "h2" | "h3";
  /** The actions, as buttons. Leave them out when there is nowhere better to go. */
  children?: ReactNode;
}) {
  return (
    <div className="m3-empty">
      <MorphingShape className="m3-empty-shape" shape="circle" viewShape="cookie" morphOnView><Icon name={icon} filled /></MorphingShape>
      <Heading>{title}</Heading>
      <p>{text}</p>
      {children ? <div className="m3-empty-actions" data-whole>{children}<span data-whole-end hidden /></div> : null}
    </div>
  );
}
