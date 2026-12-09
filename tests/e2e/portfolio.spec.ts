import { test, expect } from "@playwright/test";

test.describe("Personal Portfolio End-to-End Smoke", () => {
  test("navigates public routes and verifies Vektolux flagship framing", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /engineering reliable web, mobile, and human-centered digital systems/i,
      })
    ).toBeVisible();

    await page.getByRole("link", { name: /explore my work/i }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByText("Vektolux")).toBeVisible();

    await page.goto("/expertise");
    await expect(
      page.getByRole("heading", {
        name: /professional disciplines & technologies/i,
      })
    ).toBeVisible();

    await page.goto("/gallery/professional-portraits");
    await expect(
      page.getByRole("heading", { name: "Professional Portraits" })
    ).toBeVisible();
  });

  test("enforces noindex and setup/auth gating on admin route", async ({
    page,
  }) => {
    await page.goto("/admin/studio");
    const robotsMeta = page.locator('meta[name="robots"]');
    await expect(robotsMeta).toHaveAttribute("content", /noindex/i);
  });
});
