import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { FormOutlines } from "@/components/motion/material-form";
import type { MaterialShapeName } from "@/lib/shapes/material-shapes";
import { contactPart } from "@/lib/shared-project";
import { StageForm } from "./stage-form";

/** Every page has a pair of colors of its own (styles/stage.css). */
export type StagePage = "projects" | "about" | "skills" | "achievements" | "contact" | "resume" | "lost";

/**
 * The color a page opens with: a large panel with its title, and a form so large that the edge cuts
 * it off. The form leans toward the mouse and turns while the page scrolls. What is on it stays still.
 */
export function Stage({ page, form, change, icon, mark, art, artForms = [], as: Box = "div", growing = false, children }: {
  page: StagePage;
  form: MaterialShapeName;
  /** What the form turns into under the mouse or a finger. */
  change: MaterialShapeName;
  icon?: IconName;
  /** Two or three characters in place of the icon. */
  mark?: string;
  /** In place of the form and its icon: one that changes later, and the other forms it can have. */
  art?: ReactNode;
  artForms?: readonly MaterialShapeName[];
  as?: "div" | "header";
  /** The words start at the top, so they may appear one after the other. Those at the bottom wait for the last one. */
  growing?: boolean;
  children: ReactNode;
}) {
  // The end of the page before turns into it.
  const partOf = page === "contact" ? contactPart : () => ({});
  return (
    <Box className="stage" data-stage={page} data-whole={growing ? undefined : true} {...partOf("panel")}>
      <span className="stage-ground" data-decoration aria-hidden="true">
        <FormOutlines names={[form, ...artForms]} size={2000} />
        <span className="stage-art" data-lean="24" {...partOf("shape")}>
          {art ?? <>
            <StageForm form={form} change={change} />
            <span className="stage-mark" data-lean-still>{icon ? <Icon name={icon} filled /> : mark}</span>
          </>}
        </span>
      </span>
      {children}
      <span data-whole-end hidden />
    </Box>
  );
}
