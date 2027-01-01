import { chromium, expect } from "@playwright/test";

export async function validatePanel(email, password, visitor) {
  const browser = await chromium.launch();
  const baseURL = "http://127.0.0.1:4173";
  const settings = { baseURL, timezoneId: "America/Sao_Paulo" };
  let stage = "login";
  try {
    const page = await browser.newPage(settings);
    const guest = await browser.newPage(settings);
    for (const tab of [page, guest]) {
      tab.setDefaultTimeout(20000);
      await tab.route("**/*", (route) =>
        [baseURL, "http://127.0.0.1:54321"].includes(new URL(route.request().url()).origin)
          ? route.continue()
          : route.abort(),
      );
    }
    await page.goto("/admin/login");
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await page.waitForURL(baseURL + "/admin");
    const form = page.locator("form");
    const title = form.locator("input:not([type=file]):not([type=hidden])").first();
    const save = async () => form.getByRole("button", { name: "Salvar" }).click();
    async function upload(folder) {
      stage = "imagem " + folder;
      const buffer = await page.locator("h1").first().screenshot();
      page.once("dialog", (dialog) => dialog.accept());
      await form
        .locator("input[type=file]")
        .setInputFiles({ name: "teste.png", mimeType: "image/png", buffer });
      await form.locator('img[src*="/media/' + folder + '/"]').waitFor();
    }
    async function remove(row, table, name) {
      stage = "exclusão " + table;
      page.once("dialog", (dialog) => dialog.accept());
      await row.locator("button").last().click();
      await row.waitFor({ state: "detached" });
      await expect
        .poll(async () => {
          const { data, error } = await visitor.from(table).select("id").eq("title", name);
          return !error && data.length === 0;
        })
        .toBe(true);
    }
    stage = "criar postagem";
    await page.goto("/admin/posts");
    await page.locator('a[href="/admin/posts/novo"]').click();
    await title.pressSequentially("Feira de leitura");
    const slug = form.locator("input").nth(1);
    await expect(slug).toHaveValue("feira-de-leitura");
    await form.locator("textarea").last().fill("Texto da feira");
    await page.locator("#pub").click();
    await upload("posts");
    stage = "rascunho";
    await save();
    const post = page.locator("tbody tr").filter({ hasText: "Feira de leitura" });
    await expect(post).toContainText("Rascunho");
    const draft = await visitor.from("posts").select("id").eq("slug", "feira-de-leitura");
    expect(draft.error).toBeNull();
    expect(draft.data).toEqual([]);
    stage = "publicar postagem";
    await post.locator("a").click();
    await title.fill("Feira de leitura revisada");
    await expect(slug).toHaveValue("feira-de-leitura");
    await page.locator("#pub").click();
    await page.locator("#feat").click();
    await save();
    await expect(post).toContainText("Publicado");
    stage = "blog público";
    await guest.goto("/blog");
    await guest.getByText("Feira de leitura revisada", { exact: true }).click();
    stage = "navegação para a postagem";
    await guest.waitForURL(baseURL + "/blog/feira-de-leitura");
    stage = "leitura do conteúdo";
    await guest.getByText("Texto da feira", { exact: true }).waitFor();
    await remove(post, "posts", "Feira de leitura revisada");
    console.log(
      "Postagem validada com imagem, rascunho privado, edição, publicação, leitura e exclusão.",
    );
    stage = "criar evento";
    await page.goto("/admin/eventos");
    await page.locator('a[href="/admin/eventos/novo"]').click();
    await title.fill("Oficina de leitura");
    await form.locator("textarea").fill("Encontro literário");
    await form.locator("input[type=date]").fill("2031-03-12");
    await upload("events");
    stage = "dia a dia";
    await save();
    const event = page.locator("tbody tr").filter({ hasText: "Oficina de leitura" });
    await expect(event).toContainText("12/03/2031");
    await guest.goto("/eventos");
    const card = guest.locator("article").filter({ hasText: "Oficina de leitura" });
    await expect(card).toContainText("12/03/2031");
    stage = "editar categoria";
    await event.locator("a").click();
    await title.fill("Oficina de leitura revisada");
    await form.getByRole("combobox").click();
    await page.getByRole("option", { name: "Principal" }).click();
    await save();
    await expect(event).toContainText("Principal");
    stage = "evento principal público";
    await guest.reload();
    const section = guest.locator("section").filter({ hasText: "Eventos principais" });
    await section.getByText("Oficina de leitura revisada", { exact: true }).waitFor();
    await expect(card).toHaveCount(1);
    await expect(card).toContainText("12/03/2031");
    await remove(event, "events", "Oficina de leitura revisada");
    console.log("Evento validado com imagem, data, duas categorias, leitura pública e exclusão.");
  } catch {
    throw Error("Falha na homologação do painel em " + stage);
  } finally {
    await browser.close();
  }
}
