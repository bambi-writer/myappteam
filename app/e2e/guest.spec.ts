// Guest smoke test G1–G3 with mocked API, axe scans and 320px. Owner: qa-tester · Requirements: G1, G2, G3, N1, N4, N6
import { expect, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, mockGuestApi } from "./mocks";

test("[G1, G2, G3] a guest picks a time, fills the form and sees the confirmation", async ({ page }) => {
  const calls = await mockGuestApi(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Book your Office Hours recording" })).toBeVisible();
  // [G1] grouped by day, Eastern with zone named, duration and location shown
  await expect(page.getByRole("heading", { level: 2, name: "Tuesday, March 5, 2030" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Thursday, March 7, 2030" })).toBeVisible();
  const first = page.getByRole("radio", { name: /Tuesday, March 5, 2030, 2:00 PM EST · 60 minutes · In the studio/ });
  await expect(first).toBeVisible();
  await expect(page.getByRole("radio", { name: /4:00 PM EST · 60 minutes · Remote/ })).toBeVisible();
  await expectAccessible(page);

  await first.check();
  await page.getByRole("button", { name: "Continue" }).click();

  // [G2] details step, public-records notice tied to the email field
  await expect(page.getByRole("heading", { level: 1, name: "Your details" })).toBeFocused();
  const email = page.getByLabel(/^Email/);
  await expect(email).toHaveAccessibleDescription(/Under Florida law, e-mail addresses are public records/);
  await expect(page.getByText(/may be released under Florida's public records law/)).toBeVisible();
  await expect(page.getByLabel(/title/i)).toHaveCount(0);
  await expectAccessible(page);

  await page.getByLabel(/^Full name/).fill("Ada Example");
  await email.fill("ada@example.com");
  await page.getByRole("radio", { name: "Alumnus" }).check();
  await page.getByLabel(/^What would you like to talk about/).fill("Growing a family business");
  await page.getByLabel(/I agree to be photographed/).check();
  await page.getByRole("button", { name: "Book this time" }).click();

  // [G3] confirmation
  await expect(page.getByRole("heading", { level: 1, name: "You're booked" })).toBeFocused();
  await expect(page.getByText("Tuesday, March 5, 2030, 2:00–3:00 PM EST")).toBeVisible();
  await expect(page.getByText("About 1 hour: photos first, then the recording. Please arrive 5 minutes early.")).toBeVisible();
  await expect(page.getByText(/We'll email you the room or recording link and the questions/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Add to calendar (.ics file)" })).toHaveAttribute("href", "/api/bookings/b-new.ics");
  await expectAccessible(page);

  expect(calls.bookings).toHaveLength(1);
  expect(calls.bookings[0]).toMatchObject({ slotId: "s1", name: "Ada Example", email: "ada@example.com", connection: "alumnus", photoConsent: true, website: "" });
});

test("[G2, N1] errors: summary gets focus, links to fields, inline messages and aria-invalid", async ({ page }) => {
  const calls = await mockGuestApi(page);
  await page.goto("/");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/^Email/).fill("ada@example");
  await page.getByRole("button", { name: "Book this time" }).click();

  const summary = page.getByRole("alert").filter({ hasText: "Please fix these 5 problems" });
  await expect(summary).toBeFocused();
  for (const msg of ["Enter your full name.", "Enter an email address like name@example.com.", "Choose your connection to the College.", "Tell us what you'd like to talk about.", "Tick the box to agree to photos."]) {
    await expect(summary.getByRole("link", { name: new RegExp(msg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) })).toBeVisible();
  }
  const name = page.getByLabel(/^Full name/);
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription(/Enter your full name/);
  await summary.getByRole("link", { name: "Enter your full name." }).click();
  await expect(name).toBeFocused();
  expect(calls.bookings).toHaveLength(0);
  await expectAccessible(page);
});

test("[G3] slot just taken: the guest sees the message and the list refreshes", async ({ page }) => {
  const calls = await mockGuestApi(page, { bookingStatus: 409, bookingBody: { error: "That time was just taken. Please pick another.", code: "slot_taken" } });
  await page.goto("/");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/^Full name/).fill("Ada Example");
  await page.getByLabel(/^Email/).fill("ada@example.com");
  await page.getByRole("radio", { name: "Business leader" }).check();
  await page.getByLabel(/^What would you like to talk about/).fill("Leadership");
  await page.getByLabel(/I agree to be photographed/).check();
  await page.getByRole("button", { name: "Book this time" }).click();

  await expect(page.getByRole("alert")).toHaveText("That time was just taken. Please pick another.");
  await expect(page.getByRole("heading", { level: 1, name: "Book your Office Hours recording" })).toBeVisible();
  expect(calls.slots).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
});

test("[G3] a slot that disappeared shows 'no longer available', not 'just taken' (AX-4)", async ({ page }) => {
  await mockGuestApi(page, { bookingStatus: 404, bookingBody: { error: "That time is no longer available. Please pick another.", code: "slot_gone" } });
  await page.goto("/");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/^Full name/).fill("Ada Example");
  await page.getByLabel(/^Email/).fill("ada@example.com");
  await page.getByRole("radio", { name: "Other" }).check();
  await page.getByLabel(/^What would you like to talk about/).fill("Leadership");
  await page.getByLabel(/I agree to be photographed/).check();
  await page.getByRole("button", { name: "Book this time" }).click();
  await expect(page.getByRole("alert")).toHaveText("That time is no longer available. Please pick another.");
});

test("[G1] no open times shows a helpful message", async ({ page }) => {
  await mockGuestApi(page, { slots: [] });
  await page.goto("/");
  await expect(page.getByText(/No times are open right now/)).toBeVisible();
});

test("[G1, N1] Continue without a time shows an error and keyboard can choose a slot", async ({ page }) => {
  await mockGuestApi(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Choose a time to continue.")).toBeVisible();
  await expect(page.getByRole("radio").first()).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("radio").nth(1)).toBeChecked();
});

test.describe("[N4] 320px wide", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test("[N4] booking pages have no horizontal scroll at 320px", async ({ page }) => {
    await mockGuestApi(page);
    await page.goto("/");
    await expectNoHorizontalScroll(page);
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Continue" }).click();
    await expectNoHorizontalScroll(page);
  });
});

test("[N1] skip link is the first focusable element and targets main", async ({ page }) => {
  await mockGuestApi(page);
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute("href", "#main");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
