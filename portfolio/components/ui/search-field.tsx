import { useRef } from "react";
import { Icon } from "@/components/icon";
import { interfaceCopy } from "@/content/interface";
import { IconButton } from "./icon-button";

/** The M3 search bar, for filtering what is on the page. */
export function SearchField({ id, label, value, onChange, controls }: {
  id: string;
  /** Also the hint inside the bar. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  controls: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="m3-search m3-state">
      <Icon name="search" />
      <label className="sr-only" htmlFor={id}>{label}</label>
      <input
        ref={input}
        id={id}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        placeholder={label}
        aria-controls={controls}
        onChange={(event) => onChange(event.target.value)}
      />
      {value ? <IconButton icon="close" aria-label={interfaceCopy.clearSearch} onClick={() => { onChange(""); input.current?.focus(); }} /> : null}
    </div>
  );
}
