import { compareDates } from "@/lib/calendar";
import { MAIN_EVENTS } from "@/lib/site-data";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/eventos/")({
  component: EventsList,
});

type Ev = {
  id: string;
  title: string;
  event_date: string | null;
  category: "principal" | "dia_a_dia";
  featured: boolean;
};

function EventsList() {
  const [items, setItems] = useState<Ev[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("events")
      .select("id,title,event_date,category,featured")
      .order("event_date", { ascending: true, nullsFirst: false });
    setItems(((data ?? []) as Ev[]).sort(compareDates));
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!confirm("Excluir este evento?")) return;
    const { error } = await supabase.from("events").delete().eq("id", id).select("id").single();
    if (error) return toast.error("Operação indisponível. Confira sua sessão.");
    toast.success("Evento excluído");
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl text-primary">Eventos</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Gerencie os eventos cadastrados por ordem de mês.
          </p>
        </div>
        <Link to="/admin/eventos/$id" params={{ id: "novo" }}>
          <Button variant="hero">
            <Plus className="h-4 w-4" /> Novo evento
          </Button>
        </Link>
      </div>

      <details className="mb-6 rounded-2xl border border-border bg-card p-5">
        <summary className="cursor-pointer font-semibold text-primary">
          Calendário fixo da escola ({MAIN_EVENTS.length} eventos)
        </summary>
        <ul className="mt-3 divide-y">
          {MAIN_EVENTS.map((e) => (
            <li key={e.title} className="grid gap-1 py-2 text-sm sm:grid-cols-[9rem_1fr]">
              <span className="font-semibold text-primary">{e.month}</span>
              {e.title}
            </li>
          ))}
        </ul>
      </details>
      <div className="rounded-2xl bg-card border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-muted-foreground">Carregando…</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-muted-foreground text-center">Nenhum evento ainda.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-foreground/70">
              <tr>
                <th className="text-left px-5 py-3 font-medium">Título</th>
                <th className="text-left px-5 py-3 font-medium hidden md:table-cell">Data</th>
                <th className="text-left px-5 py-3 font-medium">Categoria</th>
                <th className="text-right px-5 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id} className="border-t border-border">
                  <td className="px-5 py-3">
                    <div className="font-medium text-primary flex items-center gap-2">
                      {e.featured && (
                        <Star className="h-3.5 w-3.5 text-[var(--highlight)] fill-[var(--highlight)]" />
                      )}
                      {e.title}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground hidden md:table-cell">
                    {e.event_date ? e.event_date.split("-").reverse().join("/") : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-secondary text-secondary-foreground">
                      {e.category === "principal" ? "Principal" : "Dia a dia"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Link to="/admin/eventos/$id" params={{ id: e.id }}>
                        <Button size="icon" variant="ghost">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button size="icon" variant="ghost" onClick={() => remove(e.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
