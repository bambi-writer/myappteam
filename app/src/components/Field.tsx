// Labelled form fields with hint, inline error, aria-invalid and aria-describedby wiring.
// Owner: frontend-developer · Requirements: G2, N1
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { t } from "../content";

interface BaseProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
}

function describedBy(id: string, hint?: ReactNode, error?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

function LabelText({ label, required }: { label: string; required?: boolean }) {
  return (
    <>
      {label} <span className="req">{required ? t("common.required") : t("common.optional")}</span>
    </>
  );
}

export function TextField({ id, label, required, hint, error, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        <LabelText label={label} required={required} />
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="field-error">
          <span className="visually-hidden">Error: </span>
          {error}
        </p>
      ) : null}
      <input id={id} name={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} required={required} {...rest} />
    </div>
  );
}

export function TextArea({ id, label, required, hint, error, ...rest }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        <LabelText label={label} required={required} />
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="field-error">
          <span className="visually-hidden">Error: </span>
          {error}
        </p>
      ) : null}
      <textarea id={id} name={id} rows={4} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} required={required} {...rest} />
    </div>
  );
}
