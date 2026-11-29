// Owner: qa-tester · Requirements: A6, N2, N3
import { describe, expect, it, vi } from "vitest";
import { passwordMatches, requireAdmin } from "../../netlify/lib/auth";
import { bookingsToCsv, csvCell } from "../../netlify/lib/csv";
import { RESEND_ENDPOINT, createEmailSender } from "../../netlify/lib/email";
import { booking, req } from "../helpers";

describe("[A6] CSV export", () => {
  it("[A6] has a header row and one row per booking, sorted by time", () => {
    const csv = bookingsToCsv([booking({ id: "b2", start: "2026-03-05T19:00:00.000Z" }), booking({ id: "b1" })]);
    const lines = csv.trim().split("\r\n");
    expect(lines[0]).toMatch(/^booking_id,status,start_utc,start_eastern,/);
    expect(lines).toHaveLength(3);
    expect(lines[1]!.startsWith("b1,")).toBe(true);
  });
  it("[A6, N2] neutralizes spreadsheet formulas and quotes commas/quotes/newlines", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell("+1 305")).toBe("'+1 305");
    expect(csvCell("@cmd")).toBe("'@cmd");
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell("line1\nline2")).toBe('"line1\nline2"');
    expect(csvCell(undefined)).toBe("");
  });
});

describe("[N2] admin auth", () => {
  it("[N2] fails closed with 503 when ADMIN_PASSWORD is unset", async () => {
    const res = requireAdmin(req("GET", "/api/admin/bookings", undefined, { Authorization: "Bearer anything" }), {});
    expect(res?.status).toBe(503);
  });
  it("[N2] 401 without a header, with a wrong password, or a non-Bearer scheme", () => {
    const env = { ADMIN_PASSWORD: "right" };
    expect(requireAdmin(req("GET", "/x"), env)?.status).toBe(401);
    expect(requireAdmin(req("GET", "/x", undefined, { Authorization: "Bearer wrong" }), env)?.status).toBe(401);
    expect(requireAdmin(req("GET", "/x", undefined, { Authorization: "Basic right" }), env)?.status).toBe(401);
  });
  it("[N2] null (allowed) with the right password", () => {
    expect(requireAdmin(req("GET", "/x", undefined, { Authorization: "Bearer right" }), { ADMIN_PASSWORD: "right" })).toBeNull();
  });
  it("[N2] compares different-length passwords safely", () => {
    expect(passwordMatches("a", "a-much-longer-password")).toBe(false);
    expect(passwordMatches("same", "same")).toBe(true);
  });
});

describe("[N3] email sender", () => {
  const msg = { to: "ada@example.com", subject: "s", html: "<p>h</p>", text: "t" };
  it("[N3] is disabled and never calls fetch without RESEND_API_KEY", async () => {
    const f = vi.fn();
    const s = createEmailSender({}, () => undefined, f as unknown as typeof fetch);
    expect(s.enabled).toBe(false);
    expect(await s.send(msg, "confirmation")).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
  it("[N3] is disabled without EMAIL_FROM even if a key is set", () => {
    expect(createEmailSender({ RESEND_API_KEY: "test-key-not-real" }, () => undefined).enabled).toBe(false);
  });
  it("[G3] posts the documented payload to Resend (fetch mocked, no network)", async () => {
    const f = vi.fn(async () => new Response("{}", { status: 200 }));
    const s = createEmailSender(
      { RESEND_API_KEY: "test-key-not-real", EMAIL_FROM: "Office Hours <podcast@example.edu>", EMAIL_REPLY_TO: "team@example.edu" },
      () => undefined,
      f as unknown as typeof fetch,
    );
    expect(await s.send(msg, "confirmation")).toBe(true);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(RESEND_ENDPOINT);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer test-key-not-real");
    expect(JSON.parse(init.body as string)).toEqual({
      from: "Office Hours <podcast@example.edu>",
      to: ["ada@example.com"],
      subject: "s",
      html: "<p>h</p>",
      text: "t",
      reply_to: "team@example.edu",
    });
  });
  it("[N3] returns false (never throws) on 429 or a network error, and logs no guest data", async () => {
    const logs: unknown[] = [];
    const log = (e: string, m?: Record<string, unknown>) => logs.push({ e, ...m });
    const s429 = createEmailSender({ RESEND_API_KEY: "k", EMAIL_FROM: "f@example.edu" }, log, (async () => new Response("", { status: 429 })) as unknown as typeof fetch);
    expect(await s429.send(msg, "reminder")).toBe(false);
    const sNet = createEmailSender({ RESEND_API_KEY: "k", EMAIL_FROM: "f@example.edu" }, log, (async () => {
      throw new TypeError("network");
    }) as unknown as typeof fetch);
    expect(await sNet.send(msg, "reminder")).toBe(false);
    expect(JSON.stringify(logs)).not.toContain("ada@example.com");
  });
});
