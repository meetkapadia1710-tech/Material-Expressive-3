import type { ComponentPropsWithRef } from "react";
import { Icon } from "@/components/icon";
import { interfaceCopy } from "@/content/interface";
import "@/styles/text-field.css";

type FieldText = {
  id: string;
  label: string;
  value: string;
  /** One line of help. An error takes its place. */
  hint?: string;
  error?: string;
  /** Shows how much of `maxLength` is used. */
  count?: boolean;
};
type TextFieldProps =
  | (FieldText & { multiline?: false } & Omit<ComponentPropsWithRef<"input">, keyof FieldText>)
  | (FieldText & { multiline: true } & Omit<ComponentPropsWithRef<"textarea">, keyof FieldText>);

/** Said out loud only near the end, in steps, so typing is not interrupted by numbers. */
function closeToLimit(length: number, limit: number) {
  const left = limit - length;
  if (left > limit * 0.05) return "";
  return left <= 0 ? interfaceCopy.noCharactersLeft : interfaceCopy.charactersLeft(Math.ceil(left / 50) * 50);
}

/** The M3 filled text field. The label rests in the field and moves up when there is text. */
export function TextField({ id, label, value, hint, error, count, multiline, className = "", ...props }: TextFieldProps) {
  const support = error ?? hint;
  const limit = count ? props.maxLength : undefined;
  const control = {
    ...props,
    id,
    value,
    className: "m3-field-input",
    // The label only knows that the field is empty when there is a placeholder.
    placeholder: props.placeholder ?? " ",
    "aria-invalid": Boolean(error),
    "aria-describedby": support ? `${id}-support` : undefined,
  };
  return (
    <div className={`m3-field ${className}`.trim()} data-multiline={multiline ? "" : undefined} data-error={error ? "" : undefined}>
      <div className="m3-field-box">
        {multiline ? <textarea {...(control as ComponentPropsWithRef<"textarea">)} /> : <input {...(control as ComponentPropsWithRef<"input">)} />}
        <label className="m3-field-label" htmlFor={id}>{label}</label>
        {error ? <Icon name="alert" /> : null}
      </div>
      <div className="m3-field-support">
        {/* An error is a new line, so it can fade in. The hint keeps its room, so nothing moves. */}
        {support ? <p key={error ? "error" : "hint"} id={`${id}-support`}>{support}</p> : null}
        {error && hint ? <p aria-hidden="true" data-room="">{hint}</p> : null}
        {limit ? <>
          <span className="m3-field-count" aria-hidden="true">{value.length.toLocaleString("en-US")}/{limit.toLocaleString("en-US")}</span>
          <span className="sr-only" aria-live="polite">{closeToLimit(value.length, limit)}</span>
        </> : null}
      </div>
    </div>
  );
}
