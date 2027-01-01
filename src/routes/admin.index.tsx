import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { FileText, Calendar, Plus } from "lucide-react";
import { PrivateDocuments } from "@/components/PrivateDocuments";
import { excludedFixedIds } from "@/lib/calendar";

export const Route = createFileRoute("/admin/")({
  component: AdminHome,
});

function AdminHome() {
  const [stats, setStats] = useState({ posts: 0, events: 0 });
  useEffect(() => {
    Promise.all([
      supabase.from("posts").select("*", { count: "exact", head: true }),
      supabase
        .from("events")
        .select("*", { count: "exact", head: true })
        .not("id", "in", excludedFixedIds),
    ]).then(([p, e]) => setStats({ posts: p.count ?? 0, events: e.count ?? 0 }));
  }, []);

  return (
    <div>
      <h1 className="font-display text-3xl text-primary">Bem-vindo ao painel</h1>
      <p className="text-muted-foreground mt-1">Gerencie postagens e eventos do Colégio PJR.</p>

      <div className="grid sm:grid-cols-2 gap-5 mt-8 max-w-2xl">
        <div className="rounded-2xl bg-card border border-border p-6">
          <div className="flex items-center gap-3 text-primary">
            <FileText className="h-5 w-5" />
            <span className="text-sm font-semibold">Postagens</span>
          </div>
          <div className="mt-4 font-display text-4xl text-primary">{stats.posts}</div>
          <Link to="/admin/posts" className="mt-4 inline-block">
            <Button variant="outline" size="sm">
              Gerenciar
            </Button>
          </Link>
        </div>
        <div className="rounded-2xl bg-card border border-border p-6">
          <div className="flex items-center gap-3 text-primary">
            <Calendar className="h-5 w-5" />
            <span className="text-sm font-semibold">Eventos</span>
          </div>
          <div className="mt-4 font-display text-4xl text-primary">{stats.events}</div>
          <Link to="/admin/eventos" className="mt-4 inline-block">
            <Button variant="outline" size="sm">
              Gerenciar
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/admin/posts/$id" params={{ id: "novo" }}>
          <Button variant="hero">
            <Plus className="h-4 w-4" /> Nova postagem
          </Button>
        </Link>
        <Link to="/admin/eventos/$id" params={{ id: "novo" }}>
          <Button variant="default">
            <Plus className="h-4 w-4" /> Novo evento
          </Button>
        </Link>
      </div>
      <section className="mt-8 rounded-2xl border border-border bg-card p-6 max-w-2xl">
        <h2 className="font-display text-2xl text-primary">Interessados em matrículas</h2>
        <p className="my-3 text-sm text-muted-foreground">
          Cadastre responsáveis e acompanhe os próximos retornos.
        </p>
        <Button variant="outline" asChild>
          <Link to="/admin/interessados">Ver interessados</Link>
        </Button>
      </section>
      <PrivateDocuments />
    </div>
  );
}
