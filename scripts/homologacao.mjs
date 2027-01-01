import { execFileSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

function check(condition, message) {
  if (!condition) throw new Error(message);
}

// Exclusivo do runner descartável. Nunca consumir credenciais do .env do site.
check(process.env.GITHUB_ACTIONS === "true", "Use o workflow de homologação.");
const env = JSON.parse(
  execFileSync("supabase", ["status", "-o", "json"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }),
);
const url = "http://127.0.0.1:54321";
check(env.API_URL === url && env.ANON_KEY && env.SERVICE_ROLE_KEY, "Instância local indisponível");
const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
};
const admin = createClient(url, env.SERVICE_ROLE_KEY, options);
const user = createClient(url, env.ANON_KEY, options);
const password = randomBytes(28).toString("hex") + "Aa!";
const email = randomUUID() + "@example.com";
const signup = await user.auth.signUp({ email, password });
check(signup.error?.code === "signup_disabled", "Conferir bloqueio de cadastro público");
const account = await admin.auth.admin.createUser({ email, password, email_confirm: true });
check(account.data.user, "Criação de conta de teste");
const user_id = account.data.user.id;
const role = await admin.from("user_roles").insert({ user_id, role: "admin" });
check(!role.error, "Atribuição de papel");
const login = await user.auth.signInWithPassword({ email, password });
check(login.data.session, "Login local " + login.error?.code);
const bucket = "documents";
const path = randomUUID() + ".pdf";
const fixture = await admin.storage
  .from(bucket)
  .upload(path, new Blob(["%PDF-1.4\n%%EOF"], { type: "application/pdf" }));
check(!fixture.error, "Preparação do documento sintético");
const docs = user.storage.from(bucket);
const signed = await docs.createSignedUrl(path, 60);
check(
  signed.data?.signedUrl && new URL(signed.data.signedUrl).origin === url,
  "Assinatura de documento privado",
);
const response = await fetch(signed.data.signedUrl, { redirect: "error" });
check(response.ok && (await response.text()).startsWith("%PDF"), "Leitura assinada");
check(!(await user.auth.signOut()).error, "Encerramento de sessão");
const start = Date.now();
async function denied(client) {
  const storage = client.storage.from(bucket);
  const list = await storage.list();
  check(!list.data?.length, "Listagem privada");
  check(!(await storage.createSignedUrl(path, 60)).data?.signedUrl, "Assinatura restrita");
  check(!(await storage.download(path)).data, "Download restrito");
}
await denied(user);
const other = createClient(url, env.ANON_KEY, options);
const ordinary = randomUUID() + "@example.com";
check(
  (await admin.auth.admin.createUser({ email: ordinary, password, email_confirm: true })).data.user,
  "Conta sem papel",
);
check(
  (await other.auth.signInWithPassword({ email: ordinary, password })).data.session,
  "Sessão sem papel",
);
await denied(other);
check(!(await other.auth.signOut()).error, "Saída sem papel");
console.log("Cadastro bloqueado, login por senha, documento privado e logout validados.");

Object.assign(process.env, {
  VITE_SUPABASE_URL: url,
  VITE_SUPABASE_PUBLISHABLE_KEY: env.ANON_KEY,
  SUPABASE_URL: url,
  SUPABASE_PUBLISHABLE_KEY: env.ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: env.SERVICE_ROLE_KEY,
});
const { createServer } = await import("vite");
const server = await createServer({
  logLevel: "silent",
  server: { host: "127.0.0.1", port: 4173, strictPort: true },
});
try {
  await server.listen();
  const { validatePanel } = await import("./painel.mjs");
  await validatePanel(email, password, user);
  await new Promise((resolve) => setTimeout(resolve, Math.max(0, 66000 - (Date.now() - start))));
  const expired = await fetch(signed.data.signedUrl, { redirect: "error", cache: "no-store" });
  check([400, 401, 403, 404].includes(expired.status), "Expiração do link privado");
  console.log("Acesso restrito e expiração do link de 60 segundos validados.");
} finally {
  await server.close();
}
