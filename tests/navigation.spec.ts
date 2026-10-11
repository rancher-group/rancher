import { expect, test } from "@playwright/test";

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`client login navigation at ${width}px`, async ({ page }) => {
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
        await route.abort();
        return;
      }
      await route.continue();
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const nav = page.locator("#navigation");
    const login = nav.getByRole("link", { name: "Client Login", exact: true });
    const menu = page.locator(".header .menu");
    if (width <= 1200) {
      await expect(login).toBeHidden();
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
    }
    await expect(login).toBeVisible();
    await expect(login).toHaveAttribute(
      "href",
      "https://clients.gorancher.com",
    );
    await expect(nav.locator("a.btn")).toBeVisible();
    await expect(nav.locator('a[href*="legal.gorancher.com"]')).toHaveCount(0);
    await login.focus();
    await expect(login).toBeFocused();
    const bounds = await login.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    if (width <= 1200) {
      await page.keyboard.press("Escape");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(menu).toBeFocused();
      await expect(login).toBeHidden();
    }
  });
}
