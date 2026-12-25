import type { ComponentPropsWithRef } from "react";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icon";
import { IconSwap } from "./icon-swap";

type IconButtonLook = {
  icon: IconName;
  /** An icon alone has no name, so every icon button needs one. */
  "aria-label": string;
  variant?: "standard" | "tonal" | "filled" | "outlined";
  /** `medium` is 56px, to sit beside medium buttons. */
  size?: "small" | "medium";
  /** The official square form of a medium one, next to a round button that matters more. */
  square?: boolean;
  /** The official wide form of a medium button, for the one that matters most. */
  wide?: boolean;
};

type IconButtonProps = Omit<ComponentPropsWithRef<"button">, "children"> & IconButtonLook & {
  /** For a button such as "copy": while it is true, the icon is a check. */
  done?: boolean;
};
type IconLinkProps = Omit<ComponentPropsWithRef<"a">, "children" | "href"> & IconButtonLook & { href: string };

const look = (variant: string, size: string, wide: boolean, square: boolean, className: string) =>
  `m3-icon-button m3-icon-button--${variant}${size === "medium" ? " m3-icon-button--medium" : ""}${wide ? " m3-icon-button--wide" : ""}${square ? " m3-icon-button--square" : ""} ${className}`.trim();

export function IconButton({ icon, done, variant = "standard", size = "small", wide = false, square = false, className = "", ...props }: IconButtonProps) {
  return (
    <button type="button" {...props} className={look(variant, size, wide, square, className)}>
      {done === undefined ? <Icon name={icon} /> : <IconSwap icon={icon} on={done} />}
    </button>
  );
}

/** The same button for something that opens another page. */
export function IconLink({ icon, variant = "standard", size = "small", wide = false, square = false, className = "", ...props }: IconLinkProps) {
  // A page of this site is loaded ahead.
  const Anchor = props.href.startsWith("/") ? Link : "a";
  return (
    <Anchor {...props} className={look(variant, size, wide, square, className)}>
      <Icon name={icon} />
    </Anchor>
  );
}
