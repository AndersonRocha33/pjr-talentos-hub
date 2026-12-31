import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function AdminChallenge({ verified }: { verified: boolean }) {
  const [factor, setFactor] = useState<{ id: string; qr?: string }>();
  const [busy, setBusy] = useState(false);
  const [value, setValue] = useState("");
  const auth = supabase.auth;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (verified) {
        const password = z.string().min(14).max(128).parse(value);
        const { error } = await auth.updateUser({ password });
        if (error) throw error;
        sessionStorage.removeItem("pjr-password");
        await auth.signOut();
        location.replace("/admin/login");
      } else if (!factor) {
        const { data, error } = await auth.mfa.listFactors();
        if (error) throw error;
        const existing = data.totp.find((f) => f.status === "verified");
        if (existing) setFactor({ id: existing.id });
        else {
          if (data.all.some((f) => f.status === "verified")) throw new Error();
          const result = await auth.mfa.enroll({
            factorType: "totp",
            issuer: "Colégio PJR",
            friendlyName: "PJR " + Date.now(),
          });
          if (result.error) throw result.error;
          setFactor({ id: result.data.id, qr: result.data.totp.qr_code });
        }
      } else {
        const { error } = await auth.mfa.challengeAndVerify({
          factorId: factor.id,
          code: z
            .string()
            .regex(/^\d{6}$/)
            .parse(value),
        });
        if (error) throw error;
        setValue("");
      }
    } catch {
      toast.error("Falha na confirmação. Confira os dados ou contate o responsável pelo acesso.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-screen grid place-items-center px-4 gradient-hero">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl bg-card p-8 shadow-2xl space-y-4"
      >
        <h1 className="font-display text-2xl text-primary">
          {verified ? "Definir nova senha" : "Verificação em duas etapas"}
        </h1>
        {factor?.qr && (
          <img
            alt="Leia o QR code no aplicativo autenticador"
            className="mx-auto w-52"
            src={factor.qr}
          />
        )}
        {verified ? (
          <Input
            aria-label="Nova senha"
            type="password"
            autoComplete="new-password"
            required
            minLength={14}
            maxLength={128}
            placeholder="Mínimo de 14 caracteres"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        ) : (
          factor && (
            <Input
              required
              aria-label="Código do autenticador"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Código de seis dígitos"
              pattern="[0-9]{6}"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          )
        )}
        <Button disabled={busy}>
          {verified || factor ? "Confirmar" : "Usar aplicativo autenticador"}
        </Button>
        <Button disabled={busy} variant="outline" type="button" onClick={() => auth.signOut()}>
          Sair
        </Button>
      </form>
    </div>
  );
}
