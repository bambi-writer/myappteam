// Step 2: the intake form (exact fields from docs/02). Client checks mirror the server; the server is authoritative.
// Owner: frontend-developer · Requirements: G2, G3, N1, N2, N4
import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import type { Connection, CreateBookingResponse, PublicSlot } from "../../shared/types";
import { CONNECTIONS } from "../../shared/types";
import { LIMITS, validateBookingInput, type FieldErrorCode } from "../../shared/validation";
import { ApiRequestError, api } from "../api/client";
import { ErrorSummary, type SummaryItem } from "../components/ErrorSummary";
import { TextArea, TextField } from "../components/Field";
import { FocusHeading } from "../components/FocusHeading";
import { strings, t, type StringKey } from "../content";
import { slotFullLabel } from "../lib/format";

export interface DetailsForm {
  name: string;
  email: string;
  introduction: string;
  connection: Connection | "";
  topic: string;
  pronunciation: string;
  needs: string;
  phone: string;
  photoConsent: boolean;
  website: string;
}

export const emptyForm: DetailsForm = {
  name: "",
  email: "",
  introduction: "",
  connection: "",
  topic: "",
  pronunciation: "",
  needs: "",
  phone: "",
  photoConsent: false,
  website: "",
};

const FIELD_ORDER = ["name", "email", "introduction", "connection", "topic", "pronunciation", "needs", "phone", "photoConsent"] as const;
type FieldName = (typeof FIELD_ORDER)[number];

function messageFor(field: string, code: FieldErrorCode | string): string {
  if (code === "tooLong") {
    const max = (LIMITS as Record<string, number>)[field] ?? 0;
    return t("error.tooLong", { max });
  }
  const key = `error.${field}.${code}`;
  const fallback = `error.${field}.required`;
  // Fall back to the field's "required" message for codes without their own copy.
  if (key in strings) return t(key as StringKey);
  if (fallback in strings) return t(fallback as StringKey);
  return t("common.networkError");
}

/** id of the element that should receive focus for a field. */
function focusId(field: FieldName): string {
  return field === "connection" ? "connection-alumnus" : field;
}

interface Props {
  slot: PublicSlot;
  form: DetailsForm;
  setForm: Dispatch<SetStateAction<DetailsForm>>;
  onBack: () => void;
  onSlotTaken: (reason: "taken" | "gone") => void;
  onBooked: (r: CreateBookingResponse) => void;
}

export function Details({ slot, form, setForm, onBack, onSlotTaken, onBooked }: Props) {
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [focusKey, setFocusKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<string | null>(null);

  const set = <K extends keyof DetailsForm>(key: K, value: DetailsForm[K]) => setForm((f) => ({ ...f, [key]: value }));

  const payload = () => ({
    slotId: slot.id,
    name: form.name,
    email: form.email,
    introduction: form.introduction,
    connection: form.connection,
    topic: form.topic,
    pronunciation: form.pronunciation,
    needs: form.needs,
    phone: form.phone,
    photoConsent: form.photoConsent,
    website: form.website,
  });

  const showErrors = (fieldErrors: Record<string, string>) => {
    const next: Partial<Record<FieldName, string>> = {};
    for (const f of FIELD_ORDER) {
      const code = fieldErrors[f];
      if (code) next[f] = messageFor(f, code);
    }
    setErrors(next);
    setFocusKey((k) => k + 1);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setAlert(null);
    const check = validateBookingInput(payload());
    if (!check.ok && !check.spam && !check.unknownFields) {
      const fieldErrors = { ...check.errors };
      delete fieldErrors.slotId;
      if (Object.keys(fieldErrors).length) {
        showErrors(fieldErrors);
        return;
      }
    }
    setErrors({});
    setSubmitting(true);
    try {
      // Typed input when the client check passes; otherwise the server's validation answers.
      const res = await api.createBooking(check.ok ? { ...check.value, website: form.website } : payload());
      onBooked(res);
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiRequestError) {
        if (err.code === "slot_taken") return onSlotTaken("taken");
        if (err.code === "slot_gone" || err.code === "slot_past") return onSlotTaken("gone");
        if (err.code === "too_many") return setAlert(t("booking.tooMany"));
        if (err.status === 400 && err.fields) return showErrors(err.fields);
      }
      setAlert(t("common.networkError"));
    }
  };

  const summary: SummaryItem[] = FIELD_ORDER.filter((f) => errors[f]).map((f) => ({ fieldId: focusId(f), message: errors[f]! }));

  return (
    <section>
      <FocusHeading focusOnMount>{t("details.title")}</FocusHeading>
      <div className="selected-slot">
        <p>
          <strong>{t("details.selected")}</strong> {slotFullLabel(slot)}
        </p>
        <button type="button" className="button link-button" onClick={onBack}>
          {t("details.change")}
        </button>
      </div>

      <ErrorSummary items={summary} focusKey={focusKey} />
      {alert ? (
        <p className="banner banner-error" role="alert">
          {alert}
        </p>
      ) : null}

      <form onSubmit={submit} noValidate>
        <TextField
          id="name"
          label={t("details.name")}
          required
          autoComplete="name"
          maxLength={LIMITS.name}
          value={form.name}
          error={errors.name}
          onChange={(e) => set("name", e.target.value)}
        />
        <TextField
          id="email"
          type="email"
          label={t("details.email")}
          required
          autoComplete="email"
          maxLength={LIMITS.email}
          value={form.email}
          error={errors.email}
          hint={<span className="notice">{t("privacy.notice")}</span>}
          onChange={(e) => set("email", e.target.value)}
        />
        <TextField
          id="introduction"
          label={t("details.introduction")}
          hint={t("details.introduction.hint")}
          maxLength={LIMITS.introduction}
          value={form.introduction}
          error={errors.introduction}
          onChange={(e) => set("introduction", e.target.value)}
        />

        <fieldset className={`field${errors.connection ? " has-error" : ""}`} aria-describedby={errors.connection ? "connection-error" : undefined}>
          <legend>
            {t("details.connection")} <span className="req">{t("common.required")}</span>
          </legend>
          {errors.connection ? (
            <p id="connection-error" className="field-error">
              <span className="visually-hidden">Error: </span>
              {errors.connection}
            </p>
          ) : null}
          {CONNECTIONS.map((c) => (
            <label key={c} className="choice">
              <input
                type="radio"
                id={`connection-${c}`}
                name="connection"
                value={c}
                checked={form.connection === c}
                aria-invalid={errors.connection ? true : undefined}
                onChange={() => set("connection", c)}
              />
              {t(`details.connection.${c}` as StringKey)}
            </label>
          ))}
        </fieldset>

        <TextArea
          id="topic"
          label={t("details.topic")}
          required
          maxLength={LIMITS.topic}
          value={form.topic}
          error={errors.topic}
          onChange={(e) => set("topic", e.target.value)}
        />
        <TextField
          id="pronunciation"
          label={t("details.pronunciation")}
          maxLength={LIMITS.pronunciation}
          value={form.pronunciation}
          error={errors.pronunciation}
          onChange={(e) => set("pronunciation", e.target.value)}
        />
        <TextArea
          id="needs"
          label={t("details.needs")}
          hint={t("details.needs.hint")}
          maxLength={LIMITS.needs}
          value={form.needs}
          error={errors.needs}
          onChange={(e) => set("needs", e.target.value)}
        />
        <TextField
          id="phone"
          type="tel"
          label={t("details.phone")}
          hint={t("details.phone.hint")}
          autoComplete="tel"
          maxLength={LIMITS.phone}
          value={form.phone}
          error={errors.phone}
          onChange={(e) => set("phone", e.target.value)}
        />

        <div className={`field checkbox-field${errors.photoConsent ? " has-error" : ""}`}>
          {errors.photoConsent ? (
            <p id="photoConsent-error" className="field-error">
              <span className="visually-hidden">Error: </span>
              {errors.photoConsent}
            </p>
          ) : null}
          <label className="choice" htmlFor="photoConsent">
            <input
              type="checkbox"
              id="photoConsent"
              name="photoConsent"
              checked={form.photoConsent}
              required
              aria-invalid={errors.photoConsent ? true : undefined}
              aria-describedby={errors.photoConsent ? "photoConsent-error" : undefined}
              onChange={(e) => set("photoConsent", e.target.checked)}
            />
            <span>
              {t("details.photoConsent")} <span className="req">{t("common.required")}</span>
            </span>
          </label>
        </div>

        {/* Honeypot for bots (docs/05). Hidden from people and assistive technology. */}
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Leave this field empty</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
        </div>

        <p className="muted small">{t("details.privacy")}</p>

        <button type="submit" className="button primary" disabled={submitting}>
          {submitting ? t("details.submitting") : t("details.submit")}
        </button>
      </form>
    </section>
  );
}
