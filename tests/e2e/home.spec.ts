import { expect, test } from "@playwright/test";

test.describe("Ana sayfa", () => {
  test("renders the Turkish homepage with the medical disclaimer", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(page).toHaveTitle(/MedLogic/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("medical-disclaimer")).toContainText("tıbbi tavsiye vermez");
  });

  test("has no horizontal overflow at this viewport", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
