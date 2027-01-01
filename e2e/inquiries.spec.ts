import { test, expect } from "@playwright/test";

for (const width of [375, 1366]) {
  const path = "/contato";
  test(path + " prepara consulta por WhatsApp em " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const external: string[] = [];
    await page.context().route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://127.0.0.1:4173") return route.continue();
      if (url.hostname === "wa.me") external.push(url.hostname);
      return route.abort();
    });
    await page.goto(path);
    const form = page.getByRole("form");
    const review = form.getByRole("button", { name: "Revisar mensagem" });
    const link = form.getByRole("link", { name: "Abrir WhatsApp" });
    const message = form.getByRole("textbox");
    await review.click();
    await expect(form.locator(":invalid")).toHaveCount(1);
    await expect(link).toHaveCount(0);

    await message.fill("   ");
    await review.click();
    await expect(form.getByRole("alert")).toBeVisible();
    await expect(link).toHaveCount(0);
    const question = "Qual o horário? & valores + opções #1";
    await message.fill("  " + question + "  ");
    await expect(link).toHaveCount(0);
    await review.click();
    await expect(link).toBeVisible();
    const url = new URL((await link.getAttribute("href"))!);
    expect(url.origin + url.pathname).toBe("https://wa.me/5585989566008");
    const intro = "Olá! Gostaria de falar com a secretaria do Colégio PJR.";
    expect(url.searchParams.get("text")).toBe(intro + "\n\n" + question);
    await message.fill("a".repeat(401));
    await expect(message).toHaveValue("a".repeat(400));
    await review.click();
    await expect(link).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(external).toEqual([]);
  });

  test("Matrículas abre direto no WhatsApp em " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const posts: string[] = [];
    await page.context().route("**/*", (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() === "POST") posts.push(url.pathname);
      if (url.hostname === "wa.me")
        return route.fulfill({ status: 200, contentType: "text/html", body: "Destino simulado" });
      return url.origin === "http://127.0.0.1:4173" ? route.continue() : route.abort();
    });
    await page.goto("/");
    if (width === 375) await page.getByRole("button", { name: "Abrir menu" }).click();
    const entry = page.locator("header").getByRole("link", { name: "Matrículas", exact: true });
    const expected =
      "https://wa.me/5585989566008?text=" +
      encodeURIComponent("Olá, gostaria de informações sobre matrícula no Colégio PJR.");
    await expect(entry).toHaveAttribute("href", expected);
    await expect(
      page.locator("footer").getByRole("link", { name: "Matrículas", exact: true }),
    ).toHaveAttribute("href", expected);
    const opened = page.waitForEvent("popup");
    await entry.click();
    const popup = await opened;
    await expect(popup).toHaveURL(expected);
    await popup.close();
    await page.goto("/matriculas");
    await expect(page.locator("main form")).toHaveCount(0);
    await expect(page.locator("main a").first()).toHaveAttribute("href", expected);
    await page.goto("/segmentos");
    const links = page.getByRole("link", { name: "Matricular neste segmento" });
    await expect(links).toHaveCount(3);
    for (const [index, label] of [
      "Educação Infantil",
      "Ensino Fundamental",
      "Ensino Médio",
    ].entries()) {
      const url = new URL((await links.nth(index).getAttribute("href"))!);
      expect(url.origin + url.pathname).toBe("https://wa.me/5585989566008");
      expect(url.searchParams.get("text")).toContain(label);
    }
    await page.goto("/sobre");
    await expect(page.getByRole("link", { name: "Quero matricular meu filho" })).toHaveAttribute(
      "href",
      expected,
    );
    expect(posts).toEqual([]);
  });
}
