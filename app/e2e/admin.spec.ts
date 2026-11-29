// Admin page with mocked API. Owner: qa-tester · Requirements: A1, A2, A3, A4, A5, A6, N1, N2, N3, N4
import { expect, test } from "@playwright/test";
import { ADMIN_PW, expectAccessible, expectNoHorizontalScroll, mockAdminApi } from "./mocks";

async function signIn(page: import("@playwright/test").Page, pw = ADMIN_PW) {
  await page.getByLabel(/^Password/).fill(pw);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("[A1, N2] /admin asks for a password and fetches no data before sign-in; wrong password is refused", async ({ page }) => {
  const seen = await mockAdminApi(page);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "Comms team sign-in" })).toBeVisible();
  expect(seen).toHaveLength(0);
  await expect(page.getByText("Ada Example")).toHaveCount(0);
  await expectAccessible(page);
  await signIn(page, "wrong-password");
  await expect(page.getByRole("alert")).toHaveText("That password didn't work.");
  await expect(page.getByText("Ada Example")).toHaveCount(0);
  expect(new URL(page.url()).search).toBe("");
});

test("[A1, N3] lists upcoming and past bookings with status and email state", async ({ page }) => {
  const seen = await mockAdminApi(page);
  await page.goto("/admin");
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "Bookings" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Upcoming (1)" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: /Ada Example — Tuesday, March 5, 2030, 2:00 PM EST/ })).toBeVisible();
  const card = page.getByRole("article", { name: /Ada Example/ });
  await expect(card.getByText("Alumnus")).toBeVisible();
  await expect(card.getByText("Growing a family business")).toBeVisible();
  await expect(card.getByText(/Confirmation: sent/)).toBeVisible();
  await expect(card.getByText(/Details: not sent/)).toBeVisible();
  await expect(page.getByText(/Email not configured/)).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Past and cancelled (1)" })).toBeVisible();
  // Past bookings are collapsed.
  await expect(page.getByRole("heading", { level: 3, name: /Grace Example/ })).toBeHidden();
  await page.getByText("Show 1 past and cancelled bookings").click();
  await expect(page.getByRole("heading", { level: 3, name: /Grace Example/ })).toBeVisible();
  expect(seen.every((s) => s.auth === `Bearer ${ADMIN_PW}`)).toBe(true);
  await expectAccessible(page);
});

test("[A3, G4] Send details is disabled until a room link is saved, then sends", async ({ page }) => {
  const seen = await mockAdminApi(page, { emailEnabled: true });
  await page.goto("/admin");
  await signIn(page);
  const card = page.getByRole("article", { name: /Ada Example/ });
  const send = card.getByRole("button", { name: /Send details/ });
  await expect(send).toBeDisabled();
  await expect(card.getByText("Add a room link and save it first.")).toBeVisible();
  await card.getByLabel(/^Room or recording link/).fill("https://zoom.example.com/j/1");
  await card.getByLabel(/^Questions for the guest/).fill("1. What brought you back to campus?");
  await card.getByRole("button", { name: /Save/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
  await expect(send).toBeEnabled();
  await send.click();
  await expect(page.getByRole("status").filter({ hasText: /Details sent/ })).toBeVisible();
  await expect(card.getByRole("button", { name: /Re-send details/ })).toBeVisible();
  expect(seen.some((s) => s.method === "PATCH" && (s.body as { roomLink: string }).roomLink === "https://zoom.example.com/j/1")).toBe(true);
  expect(seen.some((s) => s.url.endsWith("/send-details"))).toBe(true);
});

test("[A4, A6] copy room request and invite link put the right text on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await mockAdminApi(page);
  await page.goto("/admin");
  await signIn(page);
  await page.getByRole("button", { name: /Copy room request/ }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Room request copied." })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "Room request: Tuesday, March 5, 2030, 2:00 PM EST, 60 minutes. Podcast recording plus photos. Guest: Ada Example.",
  );
  await page.getByRole("button", { name: "Copy invite link" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Invite link copied." })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("https://officehours.example.org/");
});

test("[A6] Export CSV downloads a file using the admin password header", async ({ page }) => {
  const seen = await mockAdminApi(page);
  await page.goto("/admin");
  await signIn(page);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toMatch(/^office-hours-bookings-\d{4}-\d{2}-\d{2}\.csv$/);
  expect(seen.find((s) => s.url === "/api/admin/export.csv")?.auth).toBe(`Bearer ${ADMIN_PW}`);
});

test("[A5, N1] cancel asks for confirmation, marks the booking cancelled and keeps focus in place (AX-1)", async ({ page }) => {
  await mockAdminApi(page);
  await page.goto("/admin");
  await signIn(page);
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: /Cancel booking/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Booking cancelled. The time is open again." })).toBeVisible();
  const upcoming = page.getByRole("heading", { level: 2, name: "Upcoming (0)" });
  await expect(upcoming).toBeVisible();
  await expect(upcoming).toBeFocused();
});

test("[A1] a network error on Refresh keeps the admin signed in (CR-1)", async ({ page }) => {
  await mockAdminApi(page);
  await page.goto("/admin");
  await signIn(page);
  await expect(page.getByRole("heading", { level: 1, name: "Bookings" })).toBeVisible();
  await page.route("**/api/admin/bookings", (route) => route.abort());
  await page.getByRole("button", { name: "Refresh" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Something went wrong on our side" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Bookings" })).toBeVisible();
  await expect(page.getByText("Ada Example").first()).toBeVisible();
});

test("[A2, N1] adding slots with no date shows an inline error and focuses the date field (AX-2)", async ({ page }) => {
  await mockAdminApi(page);
  await page.goto("/admin");
  await signIn(page);
  await page.getByRole("button", { name: "Add slots" }).click();
  const date = page.getByLabel("Date (required)", { exact: true });
  await expect(date).toBeFocused();
  await expect(date).toHaveAttribute("aria-invalid", "true");
  await expect(date).toHaveAccessibleDescription(/Choose at least one date/);
});

test("[A2] availability: add a slot on several dates; booked slots can't be deleted", async ({ page }) => {
  const seen = await mockAdminApi(page);
  await page.goto("/admin");
  await signIn(page);
  await expect(page.getByRole("table", { name: "Open and booked slots" })).toBeVisible();
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows.nth(1)).toContainText("Booked");
  await expect(rows.nth(1).getByRole("button")).toHaveCount(0);
  await expect(rows.nth(2).getByRole("button", { name: /Delete slot Tuesday, March 5, 2030, 4:00 PM EST/ })).toBeVisible();

  await page.getByLabel("Date (required)", { exact: true }).fill("2030-04-01");
  await page.getByRole("button", { name: "Add date" }).click();
  await page.getByLabel("Date (required)", { exact: true }).fill("2030-04-08");
  await page.getByRole("button", { name: "Add date" }).click();
  await page.getByLabel(/^Start time/).fill("14:00");
  await page.getByRole("button", { name: "Add slots" }).click();
  await expect(page.getByRole("status").filter({ hasText: "1 slot added." })).toBeVisible();
  const post = seen.find((s) => s.method === "POST" && s.url === "/api/admin/slots");
  expect(post?.body).toEqual({ dates: ["2030-04-01", "2030-04-08"], time: "14:00", durationMinutes: 60, location: "studio" });
  await expectAccessible(page);
});

test.describe("[N4] admin at 320px", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test("[N4] no horizontal page scroll at 320px", async ({ page }) => {
    await mockAdminApi(page);
    await page.goto("/admin");
    await signIn(page);
    await expect(page.getByRole("heading", { level: 1, name: "Bookings" })).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
});
