// Owner: qa-tester · Requirements: G2, A2, A3, N2
import { describe, expect, it } from "vitest";
import { validateBookingInput, validateCreateSlots, validateUpdateBooking } from "../../shared/validation";
import { input } from "../helpers";

describe("[G2] booking input validation", () => {
  it("[G2] accepts the required fields only and trims", () => {
    const r = validateBookingInput(input({ name: "  Ada Example  " }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.name).toBe("Ada Example");
  });
  it("[G2] requires name, email, connection, topic and photo consent", () => {
    const r = validateBookingInput({ slotId: "slot-1" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toEqual({ name: "required", email: "required", connection: "required", topic: "required", photoConsent: "required" });
  });
  it("[G2] rejects an invalid email", () => {
    const r = validateBookingInput(input({ email: "ada@example" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.email).toBe("invalid");
  });
  it("[G2] rejects photo consent that is not literally true", () => {
    const r = validateBookingInput(input({ photoConsent: "true" }));
    expect(!r.ok && r.errors.photoConsent).toBe("required");
  });
  it("[G2] rejects an unknown connection value", () => {
    const r = validateBookingInput(input({ connection: "student" }));
    expect(!r.ok && r.errors.connection).toBe("required");
  });
  it("[N2] enforces length limits", () => {
    const r = validateBookingInput(input({ name: "x".repeat(101), topic: "y".repeat(1001), needs: "z".repeat(501) }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toMatchObject({ name: "tooLong", topic: "tooLong", needs: "tooLong" });
  });
  it("[N2] rejects unknown fields (no title or other over-collection)", () => {
    const r = validateBookingInput(input({ title: "CEO" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.unknownFields).toEqual(["title"]);
  });
  it("[N2] flags a filled honeypot as spam", () => {
    const r = validateBookingInput(input({ website: "http://spam.example" }));
    expect(!r.ok && r.spam).toBe(true);
  });
  it("[G2] validates the optional phone format", () => {
    expect(validateBookingInput(input({ phone: "+1 (305) 555-0100" })).ok).toBe(true);
    const r = validateBookingInput(input({ phone: "call me" }));
    expect(!r.ok && r.errors.phone).toBe("invalid");
  });
  it("[N2] rejects a non-object body", () => {
    expect(validateBookingInput(null).ok).toBe(false);
    expect(validateBookingInput([1]).ok).toBe(false);
  });
  it("[N2] rejects a slot id with unsafe characters", () => {
    const r = validateBookingInput(input({ slotId: "../claims/x" }));
    expect(!r.ok && r.errors.slotId).toBe("required");
  });
});

describe("[A2] slot input validation", () => {
  it("[A2] defaults duration to 60 and de-duplicates dates", () => {
    const r = validateCreateSlots({ dates: ["2026-03-03", "2026-03-03"], time: "14:00", location: "studio" });
    expect(r.ok && r.value).toEqual({ dates: ["2026-03-03"], time: "14:00", durationMinutes: 60, location: "studio" });
  });
  it("[A2] rejects bad time, location and too many dates", () => {
    const r = validateCreateSlots({ dates: Array.from({ length: 32 }, (_, i) => `2026-04-${String(i + 1).padStart(2, "0")}`), time: "2pm", location: "moon" });
    expect(!r.ok && r.errors).toMatchObject({ dates: "tooLong", time: "invalid", location: "required" });
  });
});

describe("[A3] booking update validation", () => {
  it("[A3] accepts an https room link and questions", () => {
    expect(validateUpdateBooking({ roomLink: "https://zoom.example.com/j/123", questions: "1. Why?" }).ok).toBe(true);
  });
  it("[A3, N2] rejects javascript: and other non-http links", () => {
    const r = validateUpdateBooking({ roomLink: "javascript:alert(1)" });
    expect(!r.ok && r.errors.roomLink).toBe("invalid");
  });
  it("[N2] rejects unknown fields such as status", () => {
    expect(validateUpdateBooking({ status: "cancelled" }).ok).toBe(false);
  });
});
