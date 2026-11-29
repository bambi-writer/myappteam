// Resources page (Director's request). Owner: qa-tester · Requirements: R1, N1, N4, N5
import { expect, test } from "@playwright/test";
import { expectAccessible, expectNoHorizontalScroll, mockGuestApi } from "./mocks";

test("[R1] the footer on every page links to /resources", async ({ page }) => {
  await mockGuestApi(page);
  for (const path of ["/", "/admin", "/resources"]) {
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Resources" })).toHaveAttribute("href", "/resources");
  }
});

test("[R1, N5] lists the repo, the deploy guide and official documentation, accessibly", async ({ page }) => {
  await mockGuestApi(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Resources" }).click();
  await expect(page).toHaveURL(/\/resources$/);
  await expect(page.getByRole("heading", { level: 1, name: "Resources" })).toBeVisible();
  const expectLink = async (name: RegExp, href: string) => expect(page.getByRole("link", { name })).toHaveAttribute("href", href);
  await expectLink(/GitHub repository/, "https://github.com/bambi-writer/myappteam");
  await expectLink(/Deploy guide/, "https://github.com/bambi-writer/myappteam/blob/main/app/README.md");
  await expectLink(/^React documentation/, "https://react.dev/");
  await expectLink(/^Vite documentation/, "https://vite.dev/guide/");
  await expectLink(/^TypeScript documentation/, "https://www.typescriptlang.org/docs/");
  await expectLink(/^Netlify Functions documentation/, "https://docs.netlify.com/build/functions/overview/");
  await expectLink(/^Netlify Blobs documentation/, "https://docs.netlify.com/build/data-and-storage/netlify-blobs/");
  await expectLink(/netlify\.toml/, "https://docs.netlify.com/build/configure-builds/file-based-configuration/");
  await expectLink(/^Resend documentation: send an email/, "https://resend.com/docs/api-reference/emails/send-email");
  await expectLink(/^Vitest documentation/, "https://vitest.dev/guide/");
  await expectLink(/^Playwright documentation/, "https://playwright.dev/docs/intro");
  await expectLink(/^axe-core documentation/, "https://github.com/dequelabs/axe-core");
  await expectLink(/^WCAG 2\.1/, "https://www.w3.org/TR/WCAG21/");
  // every link is https with descriptive text
  const links = page.locator("main a");
  const n = await links.count();
  expect(n).toBeGreaterThanOrEqual(25);
  for (let i = 0; i < n; i++) {
    await expect(links.nth(i)).toHaveAttribute("href", /^https:\/\//);
    expect(((await links.nth(i).textContent()) ?? "").trim().toLowerCase()).not.toMatch(/^(click here|here|link)$/);
  }
  await expectAccessible(page);
});

test.describe("[N4] resources at 320px", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  test("[N4] no horizontal scroll", async ({ page }) => {
    await page.goto("/resources");
    await expectNoHorizontalScroll(page);
  });
});
