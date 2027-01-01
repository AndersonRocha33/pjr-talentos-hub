import { test, expect } from "@playwright/test";

test("pedido de retorno exige autorização e não compartilha o contato no WhatsApp", async ({
  page,
}) => {
  await page.context().route("**/*", (route) => {
    const request = route.request();
    return request.method() === "GET" && new URL(request.url()).origin === "http://127.0.0.1:4173"
      ? route.continue()
      : route.abort();
  });
  await page.goto("/matriculas");
  const form = page.getByRole("form", { name: "Consultar vagas" });
  await form.getByLabel("Etapa de ensino").selectOption({ label: "Ensino Fundamental" });
  await form.getByLabel("Nome do responsável").fill("Contato fictício");
  await form.getByLabel("Telefone com DDD").fill("11000000001");
  await form.getByText("Enviar solicitação").click();
  await expect(form.locator("input:invalid")).toHaveCount(1);
  await form.getByRole("checkbox").check();
  await form.getByLabel("Telefone com DDD").fill("12");
  await form.getByText("Enviar solicitação").click();
  await expect(form.getByRole("alert")).toContainText("DDD");
  await form.getByLabel("Telefone com DDD").fill("11000000001");
  await form.getByLabel("Conversar pelo WhatsApp").check();
  await form.getByText("Revisar mensagem").click();
  const link = form.getByRole("link", { name: "Abrir WhatsApp" });
  await expect(link).toBeVisible();
  const text = new URL((await link.getAttribute("href"))!).searchParams.get("text");
  expect(text).not.toMatch(/Contato fictício|11000000001/);
});

for (const width of [375, 1366]) {
  for (const path of ["/contato", "/matriculas"]) {
    test(path + " prepara consulta por WhatsApp em " + width, async ({ page }) => {
      const enrollment = path === "/matriculas";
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
      if (enrollment) await form.getByLabel("Conversar pelo WhatsApp").check();
      const review = form.getByRole("button", { name: "Revisar mensagem" });
      const link = form.getByRole("link", { name: "Abrir WhatsApp" });
      const message = form.getByRole("textbox");
      await review.click();
      await expect(form.locator(":invalid")).toHaveCount(1);
      await expect(link).toHaveCount(0);
      if (enrollment) {
        await page.getByRole("link", { name: "Consultar vagas", exact: true }).click();
        await expect(page).toHaveURL(/#consulta$/);
        const segment = form.getByLabel("Etapa de ensino");
        for (const option of ["Educação Infantil", "Ensino Fundamental", "Ensino Médio"]) {
          await segment.selectOption({ label: option });
          await expect(link).toHaveCount(0);
          await review.click();
          await expect(link).toBeVisible();
          expect(new URL((await link.getAttribute("href"))!).searchParams.get("text")).toContain(
            option,
          );
        }
      } else {
        await message.fill("   ");
        await review.click();
        await expect(form.getByRole("alert")).toBeVisible();
        await expect(link).toHaveCount(0);
      }
      const question = "Qual o horário? & valores + opções #1";
      await message.fill("  " + question + "  ");
      await expect(link).toHaveCount(0);
      await review.click();
      await expect(link).toBeVisible();
      const url = new URL((await link.getAttribute("href"))!);
      expect(url.origin + url.pathname).toBe("https://wa.me/5585989566008");
      const intro = enrollment
        ? "Olá! Gostaria de consultar vagas no Colégio PJR para Ensino Médio."
        : "Olá! Gostaria de falar com a secretaria do Colégio PJR.";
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
  }
}
