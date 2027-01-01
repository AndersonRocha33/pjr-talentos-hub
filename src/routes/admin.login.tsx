import { z } from "zod";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/PasswordInput";
import { Label } from "@/components/ui/label";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Login Admin — Colégio PJR" }] }),
  component: LoginPage,
});

type EmailLink =
  | { token_hash: string; type: "invite" | "recovery" }
  | { access_token: string; refresh_token: string };

function LoginPage() {
  const [reset, setReset] = useState(false);
  const [notice, setNotice] = useState<{ role: "alert" | "status"; text: string }>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [link, setLink] = useState<EmailLink>();
  useEffect(() => {
    const params = new URLSearchParams(location.hash.slice(1));
    const type = params.get("type");
    const token_hash = params.get("token_hash");
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");
    if (!location.hash) return;
    history.replaceState(history.state, "", location.pathname);
    if (!params.has("error") && (type === "invite" || type === "recovery")) {
      if (token_hash && !access_token && !refresh_token) return setLink({ type, token_hash });
      if (access_token && refresh_token && !token_hash) {
        return setLink({ access_token, refresh_token });
      }
    }
    toast.error("Link inválido ou expirado. Solicite um novo link.");
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(undefined);
    setLoading(true);
    try {
      if (link) {
        sessionStorage.setItem("pjr-password", "1");
        const { error } =
          "token_hash" in link
            ? await supabase.auth.verifyOtp(link)
            : await supabase.auth.setSession(link);
        if (error) throw error;
      } else if (reset) {
        const { error } = await supabase.auth.resetPasswordForEmail(
          z.string().email().parse(email.trim()),
          {
            redirectTo: location.origin + "/admin/login",
          },
        );
        if (
          error?.status === 429 ||
          error?.code === "over_email_send_rate_limit" ||
          error?.code === "over_request_rate_limit"
        ) {
          setNotice({
            role: "alert",
            text: "Limite de envios atingido. Aguarde antes de tentar novamente. Confira também o último e-mail recebido.",
          });
          return;
        }
        if (error) throw error;
        setNotice({
          role: "status",
          text: "Se a conta estiver habilitada, procure por “Reset your password” na caixa de entrada e no lixo eletrônico. Use o link mais recente.",
        });
        setReset(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: z.string().email().parse(email.trim()),
          password,
        });
        if (error) throw error;
      }
    } catch {
      if (reset && !link) {
        setNotice({
          role: "alert",
          text: "Não foi possível solicitar a recuperação. Confira o e-mail informado e tente novamente mais tarde.",
        });
        return;
      }
      sessionStorage.removeItem("pjr-password");
      setLink(undefined);
      toast.error("Não foi possível autenticar. Confira os dados ou solicite um novo link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 gradient-hero">
      <div className="w-full max-w-md rounded-3xl bg-card text-card-foreground p-8 shadow-2xl border border-border">
        <Link to="/" className="flex items-center gap-2.5 mb-8">
          <div className="grid h-10 w-10 place-items-center rounded-lg gradient-hero text-[var(--highlight)]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-lg text-primary">Colégio PJR</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Painel Administrativo
            </div>
          </div>
        </Link>

        <h1 className="font-display text-2xl text-primary">
          {link ? "Confirmar acesso" : reset ? "Recuperar senha" : "Entrar"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Acesso exclusivo por convite.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {notice && (
            <p role={notice.role} className="text-sm">
              {notice.text}
            </p>
          )}
          {!link && (
            <>
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                disabled={loading}
                onChange={(e) => {
                  setNotice(undefined);
                  setEmail(e.target.value);
                }}
              />
              {!reset && (
                <>
                  <Label htmlFor="password">Senha</Label>
                  <PasswordInput
                    id="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </>
              )}
            </>
          )}
          <Button disabled={loading} className="w-full">
            {link ? "Continuar" : reset ? "Enviar link" : "Entrar"}
          </Button>
          {!link && (
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setNotice(undefined);
                setPassword("");
                setReset(!reset);
              }}
            >
              {reset ? "Voltar" : "Esqueci minha senha"}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
