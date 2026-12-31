import { test, expect } from "@playwright/test";
for (const width of [375, 1366]) {
  test("acesso sem sessão " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.route("**/*", (route) =>
      new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort(),
    );
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.name));
    const response = await page.goto("/admin/posts");
    expect(response?.headers()["cache-control"]).toContain("no-store");
    await expect(page.getByLabel("E-mail")).toBeVisible();
    expect(errors).toEqual([]);
    await expect(page.getByText("Criar conta")).toHaveCount(0);
    await page.getByText("Esqueci minha senha").click();
    await expect(page.getByRole("button", { name: "Enviar link" })).toBeVisible();
  });
}

for (const type of ["invite", "recovery"]) {
  test("link padrão do Supabase para " + type, async ({ page }) => {
    const authRequests: string[] = [];
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith("/auth/v1/")) authRequests.push(url.pathname);
      return url.origin === "http://127.0.0.1:4173" ? route.continue() : route.abort();
    });
    await page.goto("/admin/login#access_token=ficticio&refresh_token=ficticio&type=" + type);
    await expect(page.getByRole("button", { name: "Continuar" })).toBeVisible();
    await expect(page).toHaveURL("http://127.0.0.1:4173/admin/login");
    expect(authRequests).toEqual([]);
  });
  test("confirmação explícita de " + type, async ({ page }) => {
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === "http://127.0.0.1:4173"
        ? route.continue()
        : route.abort(),
    );
    await page.goto("/admin/login#type=" + type + "&token_hash=ficticio");
    await expect(page.getByRole("button", { name: "Continuar" })).toBeVisible();
    await expect(page).toHaveURL("http://127.0.0.1:4173/admin/login");
  });
}
