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
    stage = "formulário de documento privado";
    const pdf = page.getByLabel("Arquivo PDF");
    await pdf.setInputFiles({
      name: "invalido.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("invalido"),
    });
    await page.getByRole("button", { name: "Enviar PDF" }).click();
    stage = "recusa de PDF inválido";
    await page
      .getByText(/Falha no envio/)
      .first()
      .waitFor();
    stage = "seleção do PDF";
    await pdf.setInputFiles({
      name: "Manual.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%%EOF"),
    });
    await page.getByRole("button", { name: "Enviar PDF" }).click();
    stage = "envio do PDF";
    await page.getByText("Documento enviado", { exact: true }).waitFor();
    stage = "listagem do PDF";
    const row = page.getByRole("listitem").filter({ hasText: "Manual.pdf" });
    await row.waitFor();
    stage = "download privado";
    const pending = page.waitForEvent("download");
    await row.getByRole("button", { name: "Baixar PDF" }).click();
    const download = await pending;
    expect(await download.failure()).toBeNull();
    console.log("PDF inválido recusado, envio e download privados validados.");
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
    stage = "galeria pública";
    await guest.goto("/galeria");
    const photo = guest.getByRole("img", { name: "Oficina de leitura", exact: true });
    for (const width of [375, 1366]) {
      await guest.setViewportSize({ width, height: 800 });
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
      expect(await guest.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    await guest.goto("/eventos");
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
    stage = "retirada da galeria";
    await guest.goto("/galeria");
    await guest.getByRole("img", { name: "Oficina de leitura revisada" }).waitFor();
    await event.locator("a").click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Retirar foto" }).click();
    await save();
    await event.waitFor();
    await guest.reload();
    await guest.getByText("Em breve novas fotos.").waitFor();
    await expect(guest.locator("figure")).toHaveCount(0);
    await remove(event, "events", "Oficina de leitura revisada");
    console.log("Evento validado com imagem, data, duas categorias, leitura pública e exclusão.");
    stage = "acesso aos interessados";
    await guest.goto("/admin/interessados");
    await guest.locator("#email").waitFor();
    await page.goto("/admin");
    await page.getByRole("link", { name: "Ver interessados" }).click();
    const create = page.getByRole("button", { name: "Novo interessado" });
    const dialog = page.getByRole("dialog");
    const lead = page.locator("article").filter({ hasText: "Atendimento fictício" });
    const submitLead = () => dialog.getByRole("button", { name: "Salvar atendimento" }).click();
    async function openLead() {
      await create.click();
      await dialog.getByLabel("Nome do responsável").fill("Atendimento fictício");
      await dialog.getByLabel("Etapa de ensino").selectOption("infantil");
    }
    stage = "cadastro de interessado";
    await openLead();
    await dialog.getByLabel("Telefone com DDD").fill("12");
    await submitLead();
    await dialog.getByRole("alert").waitFor();
    await dialog.getByLabel("Telefone com DDD").fill("+55 (11) 00000-0000");
    await dialog.getByLabel("Próximo retorno").fill("2020-01-01");
    await submitLead();
    await expect(lead).toContainText("Retorno em atraso");
    await expect(lead.getByRole("link")).toHaveAttribute("href", "https://wa.me/5511000000000");
    stage = "duplicidade";
    await openLead();
    await dialog.getByLabel("Telefone com DDD").fill("11000000000");
    await submitLead();
    await expect(dialog.getByRole("alert")).toContainText("Já existe");
    await dialog.getByText("Cancelar").click();
    stage = "filtros e retorno";
    await page.setViewportSize({ width: 375, height: 800 });
    await page.getByLabel("Buscar responsável").fill("ficticio");
    await page.getByRole("checkbox", { name: /Retornos/ }).check();
    await lead.waitFor();
    await page.getByLabel("Filtrar por etapa").selectOption("medio");
    await expect(lead).toHaveCount(0);
    await page.getByText("Limpar filtros").click();
    stage = "atualização de atendimento";
    await lead.getByText("Editar").click();
    await dialog.getByLabel("Situação").selectOption("matriculado");
    await dialog.getByLabel("Anotações do atendimento").fill("Registro de teste");
    await submitLead();
    await expect(lead).toContainText("Matriculado");
    await page.reload();
    await expect(lead).toContainText("Registro de teste");
    await expect(lead).not.toContainText("Retorno em atraso");
    stage = "exclusão de interessado";
    await lead.getByText("Editar").click();
    page.once("dialog", (dialog) => dialog.accept());
    await dialog.getByText("Excluir").click();
    await page.getByText("Nenhum interessado cadastrado.").waitFor();
    console.log("Cadastro, filtros, retorno, matrícula e exclusão validados.");
    stage = "solicitação de matrícula pelo site";
    await guest.goto("/matriculas");
    const inquiry = guest.getByRole("form", { name: "Consultar vagas" });
    async function requestCallback(question) {
      await inquiry.getByLabel("Etapa de ensino").selectOption({ label: "Ensino Médio" });
      await inquiry.getByLabel("Nome do responsável").fill("Responsável fictício");
      await inquiry.getByLabel("Telefone com DDD").fill("+55 (11) 00000-0001");
      await inquiry.getByLabel("Sua dúvida").fill(question);
      await inquiry.getByRole("checkbox").check();
      await inquiry.getByRole("button", { name: "Enviar solicitação" }).click();
      await guest.getByText("Solicitação recebida", { exact: true }).waitFor();
    }
    await requestCallback("Quais os horários disponíveis?");
    stage = "recebimento no painel";
    await page.getByRole("button", { name: "Atualizar", exact: true }).click();
    const incoming = page.locator("article").filter({ hasText: "Responsável fictício" });
    await expect(incoming).toContainText("Novo");
    await expect(incoming).toContainText("Ensino Médio");
    await expect(incoming).toContainText("Quais os horários disponíveis?");
    await expect(incoming.getByRole("link")).toHaveAttribute("href", "https://wa.me/5511000000001");
    stage = "duplicidade pelo site";
    await incoming.getByText("Editar").click();
    await dialog.getByLabel("Situação").selectOption("contato");
    await dialog.getByLabel("Anotações do atendimento").fill("Anotação interna");
    await submitLead();
    await expect(incoming).toContainText("Em atendimento");
    await guest.getByText("Fazer outra consulta").click();
    await requestCallback("Segunda tentativa");
    await page.reload();
    await expect(incoming).toHaveCount(1);
    await expect(incoming).toContainText("Anotação interna");
    await expect(incoming).toContainText("Em atendimento");
    await expect(guest.getByText("Anotação interna")).toHaveCount(0);
    console.log("Solicitação do site, visualização administrativa e duplicidade validadas.");
  } catch {
    throw Error("Falha na homologação do painel em " + stage);
  } finally {
    await browser.close();
  }
}
