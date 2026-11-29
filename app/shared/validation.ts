// Intake field list, limits and validation, shared by client and server (server is authoritative).
// Owner: software-architect (ADR 0006) · Requirements: G2, A2, A3, N2

import { CONNECTIONS, LOCATIONS, type BookingInput, type Connection, type CreateSlotsInput, type Location, type UpdateBookingInput } from "./types";

export const LIMITS = {
  name: 100,
  email: 254,
  introduction: 150,
  topic: 1000,
  pronunciation: 100,
  needs: 500,
  phone: 30,
  roomLink: 500,
  questions: 5000,
  note: 200,
  slotId: 64,
} as const;

export const MAX_BODY_BYTES = 16 * 1024;
export const MAX_ACTIVE_BOOKINGS_PER_EMAIL = 3;
export const MAX_DATES_PER_REQUEST = 31;

/** Error codes; the UI maps them to microcopy keys. */
export type FieldErrorCode = "required" | "invalid" | "tooLong";
export type FieldErrors = Record<string, FieldErrorCode>;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const PHONE_RE = /^[0-9+().\-\s]{7,30}$/;
const ID_RE = /^[A-Za-z0-9-]{1,64}$/;

const BOOKING_FIELDS = new Set([
  "slotId", "name", "email", "introduction", "connection", "topic", "pronunciation", "needs", "phone", "photoConsent", "website",
]);

export function isValidEmail(value: string): boolean {
  return value.length <= LIMITS.email && EMAIL_RE.test(value);
}

export function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeId(value: unknown): value is string {
  return typeof value === "string" && ID_RE.test(value);
}

function str(v: unknown): string | undefined {
  return typeof v === "string" ? v.trim() : undefined;
}

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; errors: FieldErrors; unknownFields?: string[]; spam?: boolean };

/** Validate the guest intake form. Rejects unknown fields and a filled honeypot. [G2, N2] */
export function validateBookingInput(raw: unknown): ValidationResult<BookingInput> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, errors: { form: "invalid" } };
  }
  const obj = raw as Record<string, unknown>;
  const unknownFields = Object.keys(obj).filter((k) => !BOOKING_FIELDS.has(k));
  if (unknownFields.length > 0) return { ok: false, errors: { form: "invalid" }, unknownFields };

  const website = str(obj.website);
  if (website) return { ok: false, errors: { form: "invalid" }, spam: true };

  const errors: FieldErrors = {};
  const required = (key: "name" | "topic", max: number): string => {
    const v = str(obj[key]);
    if (!v) errors[key] = "required";
    else if (v.length > max) errors[key] = "tooLong";
    return v ?? "";
  };
  const optional = (key: "introduction" | "pronunciation" | "needs" | "phone", max: number): string | undefined => {
    if (obj[key] !== undefined && typeof obj[key] !== "string") {
      errors[key] = "invalid";
      return undefined;
    }
    const v = str(obj[key]);
    if (v && v.length > max) errors[key] = "tooLong";
    return v ? v : undefined;
  };

  const slotId = obj.slotId;
  if (!isSafeId(slotId)) errors.slotId = "required";

  const name = required("name", LIMITS.name);
  const email = str(obj.email) ?? "";
  if (!email) errors.email = "required";
  else if (email.length > LIMITS.email) errors.email = "tooLong";
  else if (!isValidEmail(email)) errors.email = "invalid";

  const introduction = optional("introduction", LIMITS.introduction);
  const connection = obj.connection;
  if (typeof connection !== "string" || !CONNECTIONS.includes(connection as Connection)) errors.connection = "required";
  const topic = required("topic", LIMITS.topic);
  const pronunciation = optional("pronunciation", LIMITS.pronunciation);
  const needs = optional("needs", LIMITS.needs);
  const phone = optional("phone", LIMITS.phone);
  if (phone && !errors.phone && !PHONE_RE.test(phone)) errors.phone = "invalid";
  if (obj.photoConsent !== true) errors.photoConsent = "required";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const value: BookingInput = {
    slotId: slotId as string,
    name,
    email,
    connection: connection as Connection,
    topic,
    photoConsent: true,
  };
  if (introduction) value.introduction = introduction;
  if (pronunciation) value.pronunciation = pronunciation;
  if (needs) value.needs = needs;
  if (phone) value.phone = phone;
  return { ok: true, value };
}

/** Validate an admin "add slots" request (date/time are Eastern). [A2] */
export function validateCreateSlots(raw: unknown): ValidationResult<CreateSlotsInput> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { ok: false, errors: { form: "invalid" } };
  const obj = raw as Record<string, unknown>;
  const allowed = new Set(["dates", "time", "durationMinutes", "location", "note"]);
  const unknownFields = Object.keys(obj).filter((k) => !allowed.has(k));
  if (unknownFields.length) return { ok: false, errors: { form: "invalid" }, unknownFields };
  const errors: FieldErrors = {};
  const dates = obj.dates;
  if (!Array.isArray(dates) || dates.length === 0) errors.dates = "required";
  else if (dates.length > MAX_DATES_PER_REQUEST) errors.dates = "tooLong";
  else if (!dates.every((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d))) errors.dates = "invalid";
  const time = obj.time;
  if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.time = "invalid";
  const duration = obj.durationMinutes ?? 60;
  if (typeof duration !== "number" || !Number.isInteger(duration) || duration < 15 || duration > 240) errors.durationMinutes = "invalid";
  const location = obj.location;
  if (typeof location !== "string" || !LOCATIONS.includes(location as Location)) errors.location = "required";
  const note = obj.note;
  if (note !== undefined && typeof note !== "string") errors.note = "invalid";
  else if (typeof note === "string" && note.trim().length > LIMITS.note) errors.note = "tooLong";
  if (Object.keys(errors).length) return { ok: false, errors };
  const value: CreateSlotsInput = {
    dates: [...new Set(dates as string[])],
    time: time as string,
    durationMinutes: duration as number,
    location: location as Location,
  };
  const trimmedNote = typeof note === "string" ? note.trim() : "";
  if (trimmedNote) value.note = trimmedNote;
  return { ok: true, value };
}

/** Validate an admin edit of room link and questions. [A3] */
export function validateUpdateBooking(raw: unknown): ValidationResult<UpdateBookingInput> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { ok: false, errors: { form: "invalid" } };
  const obj = raw as Record<string, unknown>;
  const unknownFields = Object.keys(obj).filter((k) => k !== "roomLink" && k !== "questions");
  if (unknownFields.length) return { ok: false, errors: { form: "invalid" }, unknownFields };
  const errors: FieldErrors = {};
  const value: UpdateBookingInput = {};
  if (obj.roomLink !== undefined) {
    if (typeof obj.roomLink !== "string") errors.roomLink = "invalid";
    else {
      const v = obj.roomLink.trim();
      if (v.length > LIMITS.roomLink) errors.roomLink = "tooLong";
      else if (v && !isHttpUrl(v)) errors.roomLink = "invalid";
      else value.roomLink = v;
    }
  }
  if (obj.questions !== undefined) {
    if (typeof obj.questions !== "string") errors.questions = "invalid";
    else if (obj.questions.length > LIMITS.questions) errors.questions = "tooLong";
    else value.questions = obj.questions.trim();
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value };
}
