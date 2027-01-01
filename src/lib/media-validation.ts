import { z } from "zod";
const formats = [
  { type: "image/png", ext: "png", magic: [137, 80, 78, 71, 13, 10, 26, 10] },
  { type: "image/jpeg", ext: "jpg", magic: [255, 216, 255] },
  { type: "image/webp", ext: "webp", magic: [82, 73, 70, 70] },
];
export async function validateImage(file: File) {
  const format = formats.find((f) => f.type === file.type);
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (
    !format ||
    !file.name.includes(".") ||
    (ext === "jpeg" ? "jpg" : ext) !== format.ext ||
    file.size < 32 ||
    file.size > 5 * 1024 * 1024
  )
    throw Error("Imagem inválida");
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (
    !format.magic.every((b, i) => head[i] === b) ||
    (ext === "webp" && String.fromCharCode(...head.slice(8, 12)) !== "WEBP")
  )
    throw Error("Assinatura inválida");
  const tail = new Uint8Array(await file.slice(-12).arrayBuffer());
  const header = new DataView(head.buffer);
  if (
    format.ext === "png" &&
    (header.getUint32(8) !== 13 ||
      header.getUint32(12) !== 0x49484452 ||
      new DataView(tail.buffer).getUint32(4) !== 0x49454e44)
  )
    throw Error("PNG incompleto");
  if (format.ext === "jpg" && (tail[10] !== 255 || tail[11] !== 217))
    throw Error("JPEG incompleto");
  if (format.ext === "webp" && header.getUint32(4, true) + 8 !== file.size)
    throw Error("WebP incompleto");
  return format.ext;
}
export const publication = z
  .object({
    title: z.string().trim().min(1).max(240),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .max(240)
      .optional(),
  })
  .passthrough();

export async function validatePdf(file: File) {
  if (
    file.type !== "application/pdf" ||
    !/\.pdf$/i.test(file.name) ||
    file.size > 5 * 1024 * 1024 ||
    !/^%PDF-\d\.\d/.test(await file.slice(0, 8).text()) ||
    !/%%EOF\s*$/.test(await file.slice(-1024).text())
  ) {
    throw Error("PDF inválido");
  }
}
