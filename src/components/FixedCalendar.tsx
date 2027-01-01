import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  fixedCalendar,
  fixedIds,
  monthDate,
  months,
  type FixedEvent,
  type Override,
} from "@/lib/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const fields = "id,title,description,event_date,updated_at";
export function FixedCalendar() {
  const [rows, setRows] = useState<Override[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [version, reload] = useState(0);
  const [item, edit] = useState<FixedEvent | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const calendar = fixedCalendar(rows);

  useEffect(() => {
    let active = true;
    setLoading(true);
    supabase
      .from("events")
      .select(fields)
      .in("id", fixedIds)
      .then(({ data, error }) => {
        if (!active) return;
        setFailed(!!error);
        setRows(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [version]);

  async function save(form: HTMLFormElement) {
    if (!item || busy) return;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const title = read("title"),
      description = read("description"),
      month = read("month");
    if (!title || !description || !months.includes(month)) {
      setError("Preencha o título, o mês e a descrição.");
      return;
    }
    const values = { title, description, event_date: monthDate(month) };
    setBusy(true);
    try {
      const table = supabase.from("events");
      const mutation = item.updated_at
        ? table.update(values).eq("id", item.id).eq("updated_at", item.updated_at)
        : table.insert({ ...values, id: item.id, category: "principal" });
      const result = await mutation.select(fields).single();
      if (result.error) {
        if (["23505", "PGRST116"].includes(result.error.code)) {
          setError("Este evento mudou em outra sessão. Feche a edição e confira a versão atual.");
          reload((v) => v + 1);
          return;
        }
        throw result.error;
      }
      setRows((old) => [...old.filter((r) => r.id !== item.id), result.data]);
      edit(null);
      toast.success("Evento fixo atualizado no calendário.");
    } catch {
      setError("Não foi possível salvar. Confira sua conexão e sua sessão.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="mb-6 rounded-2xl border border-border bg-card p-5">
      <summary className="cursor-pointer font-semibold text-primary">
        Calendário fixo da escola ({calendar.length} eventos)
      </summary>
      {loading ? (
        <p role="status">Carregando calendário…</p>
      ) : failed ? (
        <div role="alert">
          Não foi possível carregar o calendário.{" "}
          <Button onClick={() => reload((v) => v + 1)} variant="outline">
            Tentar novamente
          </Button>
        </div>
      ) : (
        <ul className="mt-3 divide-y">
          {calendar.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <div className="grid min-w-0 gap-1 sm:grid-cols-[9rem_1fr]">
                <span className="font-semibold text-primary">{e.month}</span>
                <span className="break-words">{e.title}</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                aria-label={"Editar " + e.title}
                onClick={() => {
                  setError("");
                  edit(e);
                }}
              >
                <Pencil />
                Editar
              </Button>
            </li>
          ))}
        </ul>
      )}
      {item && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !busy) edit(null);
          }}
        >
          <DialogContent className="max-h-[90dvh] w-[94vw] overflow-y-auto">
            <DialogTitle>Editar evento fixo</DialogTitle>
            <DialogDescription>
              Ao salvar, a alteração será publicada e o calendário será reorganizado pelo mês.
            </DialogDescription>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void save(e.currentTarget);
              }}
            >
              <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm font-medium">
                <label>
                  Título
                  <Input
                    className="mt-1"
                    name="title"
                    defaultValue={item.title}
                    required
                    maxLength={240}
                  />
                </label>
                <label>
                  Mês
                  <select
                    name="month"
                    className="mt-1 block w-full rounded-md border border-input bg-card p-2"
                    defaultValue={item.month}
                    required
                  >
                    {months.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Descrição
                  <Textarea
                    className="mt-1"
                    name="description"
                    rows={4}
                    defaultValue={item.description}
                    required
                    maxLength={500}
                  />
                </label>
                {error && (
                  <p role="alert" className="text-destructive">
                    {error}
                  </p>
                )}
                <div className="flex justify-end gap-2 flex-wrap">
                  <Button type="button" variant="outline" onClick={() => edit(null)}>
                    Cancelar
                  </Button>
                  <Button type="submit" variant="hero">
                    {busy ? "Salvando…" : "Salvar alterações"}
                  </Button>
                </div>
              </fieldset>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </details>
  );
}
