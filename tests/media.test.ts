import { it, expect } from "vitest";
import { validateImage, publication } from "../src/lib/media-validation";
const bytes = new Uint8Array(40);
bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
bytes.set([0, 0, 0, 13, 73, 72, 68, 82], 8);
bytes.set([73, 69, 78, 68], 32);
it("recusa imagem truncada", async () => {
  await expect(
    validateImage(new File([bytes.slice(0, 34)], "foto.png", { type: "image/png" })),
  ).rejects.toThrow();
});
it("valida assinatura e tipo", async () => {
  expect(await validateImage(new File([bytes], "foto.png", { type: "image/png" }))).toBe("png");
});
it.each([
  ["foto.jpg", "image/png"],
  ["foto.png", "image/jpeg"],
  ["foto.svg", "image/svg+xml"],
  ["foto.webp", "image/webp"],
])("recusa %s %s", async (name, type) => {
  await expect(validateImage(new File([bytes], name, { type }))).rejects.toThrow();
});
it("limita tamanho", async () => {
  await expect(
    validateImage(new File([bytes, new Uint8Array(5242880)], "foto.png", { type: "image/png" })),
  ).rejects.toThrow();
});
it("recusa título vazio e slug inválido", () => {
  expect(publication.safeParse({ title: " " }).success).toBe(false);
  expect(publication.safeParse({ title: "Blog", slug: "../" }).success).toBe(false);
});
