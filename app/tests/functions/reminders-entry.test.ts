// Owner: qa-tester · Requirements: G5, N2 (A10) — security S-2 / code review CR-6
import { afterEach, describe, expect, it, vi } from "vitest";
import reminders from "../../netlify/functions/reminders";

describe("[G5] scheduled reminders entry point", () => {
  afterEach(() => vi.restoreAllMocks());
  it("[G5, N2] never throws when storage is unavailable, and logs only the error class", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    // No Netlify environment in tests, so Blobs can't be reached; the job must fail safely.
    process.env.RESEND_API_KEY = "test-key-not-real";
    process.env.EMAIL_FROM = "Office Hours <podcast@example.edu>";
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("no network in tests"));
    try {
      await expect(reminders()).resolves.toBeUndefined();
    } finally {
      delete process.env.RESEND_API_KEY;
      delete process.env.EMAIL_FROM;
    }
    const logged = spy.mock.calls.map((c) => String(c[0])).join("\n");
    expect(logged).toContain('"event":"reminders_failed"');
    expect(logged).not.toMatch(/@example\.com|stack/i);
    expect(fetchSpy.mock.calls.some((c) => String(c[0]).includes("api.resend.com"))).toBe(false);
  });
});
