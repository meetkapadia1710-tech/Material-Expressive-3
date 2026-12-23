import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";

/** Nothing to show: one shape, one sentence and the way out. */
export function EmptyState({ icon, mark, page = false, title, text, as: Heading = page ? "h1" : "h2", children }: {
  icon?: IconName;
  /** Two or three characters in the shape, in place of an icon. */
  mark?: string;
  /** The whole page is this message: a larger shape and title. */
  page?: boolean;
  title: string;
  text: string;
  as?: "h1" | "h2" | "h3";
  /** The actions, as buttons. Leave them out when there is nowhere better to go. */
  children?: ReactNode;
}) {
  return (
    <div className={page ? "m3-empty m3-empty--page" : "m3-empty"} data-morph-in-view>
      <MorphingShape className="m3-empty-shape" shape="circle" viewShape="cookie" hoverShape="clover" morphOnView>{icon ? <Icon name={icon} /> : <span>{mark}</span>}</MorphingShape>
      <Heading>{title}</Heading>
      <p>{text}</p>
      {children ? <div className="m3-empty-actions" data-whole>{children}<span data-whole-end hidden /></div> : null}
    </div>
  );
}
