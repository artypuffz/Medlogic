import { expect, test, type Page } from "@playwright/test";

const routes = [
  { path: "/", heading: "Bilgiden klinik düşünceye." },
  { path: "/panel", heading: "Panel" },
  { path: "/dersler", heading: "Dersler" },
  { path: "/dersler/dahiliye", heading: "Dahiliye" },
  { path: "/dersler/dahiliye/kardiyoloji", heading: "Kardiyoloji" },
  { path: "/konular/atriyal-fibrilasyon", heading: "Atriyal fibrilasyon" },
  { path: "/ara?q=kalp", heading: "Arama" },
  { path: "/giris", heading: "Giriş yap" },
] as const;

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

for (const { path, heading } of routes) {
  test(`${path} renders without horizontal overflow`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator("#main-content")).toBeVisible();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  });
}

test("unknown routes render the Turkish not-found page and are not indexable", async ({ page }) => {
  // With Cache Components, the first request for an unknown param streams the
  // static shell (HTTP 200) before notFound() resolves; later requests get 404.
  // Next.js marks the streamed response noindex. See docs/SPRINT_0_REPORT.md.
  const response = await page.goto(`/dersler/dahiliye/olmayan-${test.info().project.name}`);
  expect([200, 404]).toContain(response?.status());
  await expect(page.getByRole("heading", { name: "Sayfa bulunamadı" }).first()).toBeVisible();
  if (response?.status() === 200) {
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  }
});

test("cardiology page lists subcategories and topics with premium indicators", async ({ page }) => {
  await page.goto("/dersler/dahiliye/kardiyoloji");
  const breadcrumb = page.getByRole("navigation", { name: "Sayfa yolu" });
  await expect(breadcrumb.getByRole("link", { name: "Dersler" })).toBeVisible();
  await expect(breadcrumb.getByText("Kardiyoloji")).toHaveAttribute("aria-current", "page");
  for (const name of ["İskemik kalp hastalıkları", "Kalp yetersizliği", "Aritmiler"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  await expect(page.getByTestId("premium-badge")).toHaveCount(3);
});

test("topic placeholder shows no medical content", async ({ page }) => {
  await page.goto("/konular/akut-koroner-sendrom");
  await expect(page.getByText("Bu konunun içeriği henüz yayımlanmadı")).toBeVisible();
  await expect(page.getByTestId("premium-badge")).toBeVisible();
});

test("dashboard labels illustrative progress as demo data", async ({ page }) => {
  await page.goto("/panel");
  const card = page.getByTestId("demo-progress-card");
  await expect(card.getByTestId("demo-data-badge")).toHaveText(/Örnek veri/);
  await expect(card.getByRole("progressbar")).toHaveCount(3);
});

test("search form finds topics with Turkish-insensitive matching", async ({ page }) => {
  await page.goto("/ara");
  const input = page.getByRole("searchbox", { name: "Konu veya kategori ara" }).last();
  await input.fill("fibrilasyon");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/ara\?q=fibrilasyon/);
  await expect(
    page.getByTestId("search-results").getByRole("link", { name: /Atriyal fibrilasyon/ }),
  ).toBeVisible();
});

test("login placeholder cannot be submitted", async ({ page }) => {
  await page.goto("/giris");
  await expect(page.getByTestId("login-unavailable")).toBeVisible();
  await expect(page.getByLabel("E-posta")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Giriş yakında açılacak" })).toBeDisabled();
});

test("skip link is the first focusable element and targets main content", async ({ page }) => {
  await page.goto("/panel");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "İçeriğe geç" });
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute("href", "#main-content");
});

test("theme switcher toggles dark mode and persists it", async ({ page }) => {
  await page.goto("/panel");
  await page.getByTestId("theme-switcher").click();
  await page.getByRole("menuitemradio", { name: "Koyu" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByTestId("theme-switcher").click();
  await page.getByRole("menuitemradio", { name: "Açık" }).click();
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("user menu shows the guest state with honest unavailable items", async ({ page }) => {
  await page.goto("/panel");
  await page.getByTestId("user-menu-trigger").click();
  await expect(page.getByRole("menu").getByText("Misafir")).toBeVisible();
  await expect(page.getByRole("menuitem", { name: /Profil/ })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(page.getByRole("menuitem", { name: "Giriş yap" })).toBeVisible();
});

test("navigation is reachable at every viewport", async ({ page }, testInfo) => {
  await page.goto("/panel");
  const isDesktopLayout = (page.viewportSize()?.width ?? 0) >= 1024;
  if (isDesktopLayout) {
    const sidebar = page.getByRole("complementary").getByRole("navigation", { name: "Ana menü" });
    await expect(sidebar.getByRole("link", { name: "Panel" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByTestId("mobile-nav-trigger")).toBeHidden();
  } else {
    const trigger = page.getByTestId("mobile-nav-trigger");
    await expect(trigger).toBeVisible();
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menü" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("link", { name: "Dersler" }).click();
    await expect(page).toHaveURL(/\/dersler$/);
    await expect(dialog).toBeHidden();
  }
  testInfo.annotations.push({ type: "layout", description: isDesktopLayout ? "sidebar" : "sheet" });
});
