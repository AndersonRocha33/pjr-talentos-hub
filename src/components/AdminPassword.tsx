import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export function AdminPassword() {
  const [busy, setBusy] = useState(false);
  const [value, setValue] = useState("");
  const auth = supabase.auth;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const password = z.string().min(14).max(128).parse(value);
      const { error } = await auth.updateUser({ password });
      if (error) throw error;
      sessionStorage.removeItem("pjr-password");
      await auth.signOut();
      location.replace("/admin/login");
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
        <h1 className="font-display text-2xl text-primary">Definir nova senha</h1>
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
        <Button disabled={busy}>Confirmar</Button>
        <Button disabled={busy} variant="outline" type="button" onClick={() => auth.signOut()}>
          Sair
        </Button>
      </form>
    </div>
  );
}
