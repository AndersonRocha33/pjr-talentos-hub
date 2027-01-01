import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabase } from "@/integrations/supabase/client";
import { validateImage, validatePdf } from "./media-validation";
import { z } from "zod";

const upload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: FormData) => input)
  .handler(async ({ data }) => {
    const folder = z.enum(["events", "posts"]).parse(data.get("folder"));
    const file = data.get("file");
    if (!(file instanceof File)) throw Error("Arquivo inválido");
    const ext = await validateImage(file);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const bucket = supabaseAdmin.storage.from("media");
    const path = folder + "/" + crypto.randomUUID() + "." + ext;
    const { error } = await bucket.upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw Error("Falha no envio");
    return bucket.getPublicUrl(path).data.publicUrl;
  });

export async function uploadPublicImage(file: File, folder: "events" | "posts") {
  await validateImage(file);
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw Error("Sessão necessária");
  const data = new FormData();
  data.set("folder", folder);
  data.set("file", file);
  return upload({ data, headers: { Authorization: "Bearer " + session.access_token } });
}

export async function signedDocument(path: string) {
  z.string()
    .regex(/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.pdf$/i)
    .parse(path);
  const { data, error } = await supabase.storage
    .from("documents")
    .createSignedUrl(path, 60, { download: true });
  if (error) throw Error("Documento indisponível");
  return data.signedUrl;
}

const sendPdf = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: FormData) => input)
  .handler(async ({ data }) => {
    const file = data.get("file");
    if (!(file instanceof File)) throw Error("Arquivo inválido");
    await validatePdf(file);
    const name =
      file.name
        .slice(0, -4)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^A-Za-z0-9_-]+/g, "-")
        .slice(0, 60) || "Documento";
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage
      .from("documents")
      .upload(name + "-" + crypto.randomUUID() + ".pdf", file, {
        contentType: "application/pdf",
        upsert: false,
        cacheControl: "0",
      });
    if (error) throw Error("Falha no envio");
    return true;
  });

export async function uploadPrivatePdf(file: File) {
  await validatePdf(file);
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw Error("Sessão necessária");
  const data = new FormData();
  data.set("file", file);
  return sendPdf({ data, headers: { Authorization: "Bearer " + session.access_token } });
}
