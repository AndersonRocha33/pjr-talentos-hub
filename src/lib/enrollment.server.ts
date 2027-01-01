import { getRequest, getRequestIP, setResponseHeader } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { enrollmentRequest } from "./enrollment";

const attempts = new Map<string, number>();
let resetAt = 0;
let total = 0;
function allow() {
  const now = Date.now();
  if (now >= resetAt) {
    attempts.clear();
    total = 0;
    resetAt = now + 60000;
  }
  if (total >= 60) return false;
  const ip = getRequestIP();
  if (ip) {
    const used = attempts.get(ip) ?? 0;
    if (used >= 6) return false;
    attempts.set(ip, used + 1);
  }
  total++;
  return true;
}

export async function receiveEnrollment(input: unknown) {
  setResponseHeader("Cache-Control", "no-store");
  const request = getRequest();
  if (request.method !== "POST" || request.headers.get("origin") !== new URL(request.url).origin)
    return "invalid";
  if (!allow()) return "limited";
  const parsed = enrollmentRequest.safeParse(input);
  if (!parsed.success) return "invalid";
  const { name, phone, segment, question } = parsed.data;
  try {
    const { error } = await supabaseAdmin.from("enrollment_leads").insert({
      contact_name: name,
      phone,
      segment,
      status: "novo",
      follow_up: null,
      notes: ["Solicitação de retorno pelo site.", question].filter(Boolean).join("\n"),
    });
    // A resposta pública não revela a existência de um contato nem altera o atendimento.
    if (error && error.code !== "23505") return "failed";
    return "received";
  } catch {
    return "failed";
  }
}
