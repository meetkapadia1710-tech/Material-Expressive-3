interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  "aria-label": string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, ...props }: SwitchProps) {
  return (
    <label className="m3-switch">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} {...props} />
      <span className="m3-switch-track">
        <span className="m3-switch-handle" />
      </span>
    </label>
  );
}
