import { test, expect } from "@playwright/test";
for (const width of [375, 1366]) {
  test("prévia institucional em português " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === "http://127.0.0.1:4173"
        ? route.continue()
        : route.abort(),
    );
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    const logo = page.locator("header img");
    await expect
      .poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    await expect(page.locator("main h1")).toContainText(/Educar/i);
    await expect(
      page.getByRole("navigation", { name: "Destaques do colégio" }).getByRole("link"),
    ).toHaveCount(6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(page.locator("footer")).toHaveCSS("background-color", "rgb(196, 18, 46)");
    await expect(page.locator("main h1")).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(page.locator("main .gradient-hero").first()).toHaveCSS(
      "background-image",
      /rgb\(196, 18, 46\)/,
    );
    await expect(page.locator("main")).not.toContainText("100%");
    await expect(page.locator('main a[href="/segmentos#infantil"]')).toContainText("2 a 5 anos");
    await expect(page.locator("main")).not.toContainText(/6 a 14 anos|15 a 17 anos/i);
    if (width === 375) {
      const floating = page.locator('a[aria-label="Falar no WhatsApp"]');
      await expect(floating).toBeHidden();
      await page.locator("footer").scrollIntoViewIfNeeded();
      await expect(floating).toBeVisible();
    }
    await page.locator('main a[href="/segmentos#medio"]').click();
    await expect(page).toHaveURL(/segmentos#medio$/);
    await expect(page.locator("#medio h2")).toHaveText("Ensino Médio");
    await expect(page.locator("#infantil")).toContainText("2 a 5 anos");
    await expect(page.locator("#fundamental")).not.toContainText(/\d+ anos/i);
    await expect(page.locator("#medio")).not.toContainText(/\d+ anos/i);
    await page.getByRole("link", { name: "Privacidade", exact: true }).click();
    await expect(page).toHaveURL(/contato#privacidade$/);
    await expect(page.locator("#privacidade")).toContainText("Privacidade no atendimento");
    await expect(page.locator("main iframe")).toHaveCount(0);
    const location = page.locator("main").getByRole("link", { name: /Pedir localização/ });
    await expect(location).toHaveAttribute("href", /^https:\/\/wa\.me\/5585989566008/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}
