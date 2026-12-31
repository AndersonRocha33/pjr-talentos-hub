import { z } from "zod";
import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Login Admin — Colégio PJR" }] }),
  component: LoginPage,
});

function LoginPage() {
  const [reset, setReset] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [link, setLink] = useState<{ token_hash: string; type: "invite" | "recovery" }>();
  useEffect(() => {
    const params = new URLSearchParams(location.hash.slice(1));
    const type = params.get("type"),
      token_hash = params.get("token_hash");
    if (token_hash && (type === "invite" || type === "recovery")) {
      history.replaceState(history.state, "", location.pathname);
      setLink({ type, token_hash });
    }
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (link) {
        sessionStorage.setItem("pjr-password", "1");
        const { error } = await supabase.auth.verifyOtp(link);
        if (error) throw error;
      } else if (reset) {
        await supabase.auth.resetPasswordForEmail(z.string().email().parse(email.trim()), {
          redirectTo: location.origin + "/admin/login",
        });
        toast.success("Se a conta estiver habilitada, confira seu e-mail.");
        setReset(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: z.string().email().parse(email.trim()),
          password,
        });
        if (error) throw error;
      }
    } catch {
      sessionStorage.removeItem("pjr-password");
      toast.error("Não foi possível autenticar. Confira os dados ou solicite um novo link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 gradient-hero">
      <div className="w-full max-w-md rounded-3xl bg-card text-card-foreground p-8 shadow-2xl border border-border">
        <Link to="/" className="flex items-center gap-2.5 mb-8">
          <div className="grid h-10 w-10 place-items-center rounded-lg gradient-hero text-[var(--gold)]">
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
          {!link && (
            <>
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {!reset && (
                <>
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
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
              onClick={() => {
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
