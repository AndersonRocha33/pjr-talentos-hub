import { execFileSync } from "node:child_process";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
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
const before = await docs.list();
check(
  !before.error && !before.data.some((file) => file.name === path),
  "Documento visível antes de MFA",
);
const mfa = user.auth.mfa;
const enrollment = await mfa.enroll({ factorType: "totp" });
check(enrollment.data, "Inscrição TOTP");

// RFC 6238, somente com o segredo efêmero gerado para a conta sintética.
function totp(secret) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.replace(/=+$/, "")]
    .map((char) => alphabet.indexOf(char).toString(2).padStart(5, "0"))
    .join("");
  const key = Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac("sha1", key).update(counter).digest();
  return String((digest.readUInt32BE(digest[19] & 15) & 0x7fffffff) % 1000000).padStart(6, "0");
}
const verified = await mfa.challengeAndVerify({
  factorId: enrollment.data.id,
  code: totp(enrollment.data.totp.secret),
});
check(!verified.error, "Verificação TOTP");
check((await mfa.getAuthenticatorAssuranceLevel()).data?.currentLevel === "aal2", "Sessão AAL2");
const signed = await docs.createSignedUrl(path, 60);
check(
  signed.data?.signedUrl && new URL(signed.data.signedUrl).origin === url,
  "Assinatura de documento privado",
);
const response = await fetch(signed.data.signedUrl, { redirect: "error" });
check(response.ok && (await response.text()).startsWith("%PDF"), "Leitura assinada");
check(!(await user.auth.signOut()).error, "Encerramento de sessão");
console.log("Cadastro bloqueado, login, MFA, documento privado e logout validados.");
