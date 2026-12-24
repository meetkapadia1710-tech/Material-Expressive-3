import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { MorphingShape } from "@/components/motion/morphing-shape";

/** Nothing to show: one shape, one sentence and the way out. A whole page of it has a copy in `public/offline.html`. */
export function EmptyState({ icon, mark, page = false, title, text, as: Heading = page ? "h1" : "h2", children }: {
  icon?: IconName;
  /** The whole page is this message: a larger shape and title. */
  page?: boolean;
  /** On the shape of a whole page, in place of an icon: two or three characters. */
  mark?: string;
  title: string;
  text: string;
  as?: "h1" | "h2" | "h3";
  /** The actions, as buttons. Leave them out when there is nowhere better to go. */
  children?: ReactNode;
}) {
  return (
    <div className={page ? "m3-empty m3-empty--page" : "m3-empty"}>
      {page
        ? (
          <div className="m3-empty-art" data-lean data-shape-scope aria-hidden="true">
            <MorphingShape className="m3-empty-shape" shape="cookie" hoverShape="cookie" focusShape="cookie" pressShape="clover" />
            <span data-lean-still>{mark}</span>
          </div>
        )
        : <MorphingShape className="m3-empty-shape" shape="circle" viewShape="cookie" morphOnView>{icon ? <Icon name={icon} /> : null}</MorphingShape>}
      <Heading>{title}</Heading>
      <p>{text}</p>
      {children ? <div className="m3-empty-actions" data-whole>{children}<span data-whole-end hidden /></div> : null}
    </div>
  );
}
