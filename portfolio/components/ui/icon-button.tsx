import type { ComponentPropsWithRef } from "react";
import { Icon, type IconName } from "@/components/icon";
import { IconSwap } from "./icon-swap";

type IconButtonLook = {
  icon: IconName;
  /** An icon alone has no name, so every icon button needs one. */
  "aria-label": string;
  variant?: "standard" | "tonal";
  /** `medium` is 56px, to sit beside medium buttons. */
  size?: "small" | "medium";
};

type IconButtonProps = Omit<ComponentPropsWithRef<"button">, "children"> & IconButtonLook & {
  /** For a button such as "copy": while it is true, the icon is a check. */
  done?: boolean;
};
type IconLinkProps = Omit<ComponentPropsWithRef<"a">, "children"> & IconButtonLook;

const look = (variant: string, size: string, className: string) =>
  `m3-icon-button m3-icon-button--${variant}${size === "medium" ? " m3-icon-button--medium" : ""} ${className}`.trim();

export function IconButton({ icon, done, variant = "standard", size = "small", className = "", ...props }: IconButtonProps) {
  return (
    <button type="button" {...props} className={look(variant, size, className)}>
      {done === undefined ? <Icon name={icon} /> : <IconSwap icon={icon} on={done} />}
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
