import type { ComponentPropsWithRef } from "react";
import { Icon, type IconName } from "@/components/icon";

type IconButtonLook = {
  icon: IconName;
  /** An icon alone has no name, so every icon button needs one. */
  "aria-label": string;
  variant?: "standard" | "tonal" | "outlined";
  /** `medium` is 56px, to sit beside medium buttons. */
  size?: "small" | "medium";
};

type IconButtonProps = Omit<ComponentPropsWithRef<"button">, "children"> & IconButtonLook;
type IconLinkProps = Omit<ComponentPropsWithRef<"a">, "children"> & IconButtonLook;

const look = (variant: string, size: string, className: string) =>
  `m3-icon-button m3-icon-button--${variant}${size === "medium" ? " m3-icon-button--medium" : ""} ${className}`.trim();

export function IconButton({ icon, variant = "standard", size = "small", className = "", ...props }: IconButtonProps) {
  return (
    <button type="button" {...props} className={look(variant, size, className)}>
      <Icon name={icon} />
    </button>
  );
}

/** The same button for something that opens another page. */
export function IconLink({ icon, variant = "standard", size = "small", className = "", ...props }: IconLinkProps) {
  return (
    <a {...props} className={look(variant, size, className)}>
      <Icon name={icon} />
    </a>
  );
}
