import type { ComponentPropsWithRef } from "react";

type FilterChipProps = ComponentPropsWithRef<"button"> & {
  /** Leave out for a chip that only removes a filter: it has no selected state. */
  selected?: boolean;
};

export function FilterChip({ selected, className = "", ...props }: FilterChipProps) {
  return <button type="button" {...props} aria-pressed={selected} className={`m3-chip ${className}`.trim()} />;
}
