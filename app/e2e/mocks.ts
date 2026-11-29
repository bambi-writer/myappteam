// Mocked API for browser tests (no real server, no email, fake data only). Owner: qa-tester · Requirements: N6
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const SLOTS = [
  { id: "s1", start: "2030-03-05T19:00:00.000Z", durationMinutes: 60, location: "studio" },
  { id: "s2", start: "2030-03-05T21:00:00.000Z", durationMinutes: 60, location: "remote", note: "Zoom link comes by email" },
  { id: "s3", start: "2030-03-07T15:00:00.000Z", durationMinutes: 60, location: "studio" },
];

export const ADMIN_PW = "e2e-only-passphrase";

export const BOOKINGS = [
  {
    id: "b1",
    slotId: "s1",
    start: "2030-03-05T19:00:00.000Z",
    durationMinutes: 60,
    location: "studio",
    name: "Ada Example",
    email: "ada@example.com",
    connection: "alumnus",
    topic: "Growing a family business",
    photoConsent: true,
    status: "booked",
    confirmationSentAt: "2030-03-01T12:00:00.000Z",
    createdAt: "2030-03-01T12:00:00.000Z",
    updatedAt: "2030-03-01T12:00:00.000Z",
  },
  {
    id: "b0",
    slotId: "s0",
    start: "2020-01-07T19:00:00.000Z",
    durationMinutes: 60,
    location: "remote",
    name: "Grace Example",
    email: "grace@example.com",
    connection: "faculty",
    topic: "Research",
    photoConsent: true,
    status: "cancelled",
    cancelledAt: "2020-01-05T12:00:00.000Z",
    createdAt: "2020-01-01T12:00:00.000Z",
    updatedAt: "2020-01-05T12:00:00.000Z",
  },
];

export async function mockGuestApi(page: Page, opts: { bookingStatus?: number; bookingBody?: unknown; slots?: unknown[] } = {}) {
  const calls = { slots: 0, bookings: [] as unknown[] };
  await page.route("**/api/slots", async (route) => {
    calls.slots++;
    await route.fulfill({ json: { slots: opts.slots ?? SLOTS } });
  });
  await page.route("**/api/bookings", async (route) => {
    calls.bookings.push(route.request().postDataJSON());
    await route.fulfill({
      status: opts.bookingStatus ?? 201,
      json: opts.bookingBody ?? {
        booking: { id: "b-new", start: SLOTS[0]!.start, durationMinutes: 60, location: "studio", icsUrl: "/api/bookings/b-new.ics" },
        emailSent: false,
      },
    });
  });
  return calls;
}

export async function mockAdminApi(page: Page, opts: { emailEnabled?: boolean } = {}) {
  const seen: { method: string; url: string; auth: string | null; body: unknown }[] = [];
  const bookings = structuredClone(BOOKINGS) as Record<string, unknown>[];
  await page.route("**/api/admin/**", async (route) => {
    const r = route.request();
    const url = new URL(r.url());
    seen.push({ method: r.method(), url: url.pathname, auth: r.headers()["authorization"] ?? null, body: r.postDataJSON?.() ?? null });
    if (r.headers()["authorization"] !== `Bearer ${ADMIN_PW}`) {
      return route.fulfill({ status: 401, json: { error: "That password didn't work.", code: "unauthorized" } });
    }
    if (url.pathname === "/api/admin/bookings" && r.method() === "GET") {
      return route.fulfill({ json: { bookings, emailEnabled: opts.emailEnabled ?? false, inviteUrl: "https://officehours.example.org/" } });
    }
    if (url.pathname === "/api/admin/slots" && r.method() === "GET") {
      return route.fulfill({ json: { slots: SLOTS.map((s, i) => ({ ...s, booked: i === 0 })) } });
    }
    if (url.pathname === "/api/admin/slots" && r.method() === "POST") {
      return route.fulfill({ status: 201, json: { slots: [{ id: "n1", start: "2030-04-01T18:00:00.000Z", durationMinutes: 60, location: "studio", booked: false }] } });
    }
    const m = /^\/api\/admin\/bookings\/([^/]+)(?:\/(.+))?$/.exec(url.pathname);
    if (m) {
      const b = bookings.find((x) => x.id === m[1])!;
      if (r.method() === "PATCH") Object.assign(b, r.postDataJSON());
      if (m[2] === "send-details") Object.assign(b, { status: "details_sent", detailsSentAt: "2030-03-02T15:00:00.000Z" });
      if (m[2] === "cancel") Object.assign(b, { status: "cancelled", cancelledAt: "2030-03-02T15:00:00.000Z" });
      return route.fulfill({ json: { booking: b, emailSent: m[2] === "send-details" } });
    }
    if (url.pathname === "/api/admin/export.csv") {
      return route.fulfill({ status: 200, headers: { "Content-Type": "text/csv" }, body: "booking_id,status\r\nb1,booked\r\n" });
    }
    return route.fulfill({ status: 404, json: { error: "Not found." } });
  });
  return seen;
}

/** [N1] zero serious or critical axe violations against WCAG 2.0/2.1 A and AA. */
export async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

/** [N4] no horizontal scrolling. */
export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}
