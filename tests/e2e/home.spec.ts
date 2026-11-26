import { expect, test } from "@playwright/test";

test.describe("Ana sayfa", () => {
  test("renders the Turkish landing page with tagline and disclaimer", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page.locator("html")).toHaveAttribute("lang", "tr");
    await expect(page).toHaveTitle(/MedLogic/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bilgiden klinik düşünceye.");
    await expect(page.getByTestId("medical-disclaimer")).toContainText("tıbbi tavsiye vermez");
  });

  test("primary call to action leads to the subjects page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Konulara göz at" }).click();
    await expect(page).toHaveURL(/\/dersler$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dersler");
  });
});
