import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { MAIN_EVENTS } from "@/lib/site-data";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, Star } from "lucide-react";

export const Route = createFileRoute("/eventos")({
  head: () => ({
    meta: [
      { title: "Eventos — Colégio PJR" },
      {
        name: "description",
        content: "Datas marcantes e eventos do dia a dia do Colégio Padre João da Rocha.",
      },
      { property: "og:title", content: "Eventos — Colégio PJR" },
    ],
  }),
  component: EventosPage,
});

type Event = {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  image: string | null;
  featured: boolean;
  category: "principal" | "dia_a_dia";
};

function EventosPage() {
  const [items, setItems] = useState<Event[]>([]);

  useEffect(() => {
    supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: false, nullsFirst: false })
      .then(({ data }) => setItems((data ?? []) as Event[]));
  }, []);

  const dia = items.filter((e) => e.category === "dia_a_dia");
  const principais = items.filter((e) => e.category === "principal");

  return (
    <SiteLayout>
      <section className="gradient-hero text-primary-foreground py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
            Eventos
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">
            Calendário que celebra a vida escolar
          </h1>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-16">
        <h2 className="font-display text-3xl text-primary mb-2">Eventos principais</h2>
        <p className="text-muted-foreground mb-8">
          Datas tradicionais que marcam o ano letivo no PJR.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {principais.map((e) => (
            <article key={e.id} className="rounded-2xl bg-card border border-border p-6">
              {e.image && (
                <img
                  src={e.image}
                  alt=""
                  className="mb-4 aspect-video w-full rounded-xl object-cover"
                />
              )}
              {e.event_date && (
                <div className="flex items-center gap-2 text-xs font-semibold text-[var(--highlight)]">
                  <Star className="h-3.5 w-3.5" /> {e.event_date.split("-").reverse().join("/")}
                </div>
              )}
              <h3 className="mt-2 font-display text-xl text-primary">{e.title}</h3>
              {e.description && (
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {e.description}
                </p>
              )}
            </article>
          ))}
          {MAIN_EVENTS.map((e) => (
            <div
              key={e.title}
              className="rounded-2xl bg-card border border-border p-6 hover:border-[var(--highlight)]/60 hover:shadow-[var(--shadow-soft)] transition-all"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--highlight)] uppercase tracking-wider">
                <Star className="h-3.5 w-3.5" /> {e.month}
              </div>
              <h3 className="mt-2 font-display text-xl text-primary">{e.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{e.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/40 py-16">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="font-display text-3xl text-primary mb-2">Eventos do dia a dia</h2>
          <p className="text-muted-foreground mb-8">
            Acontece no PJR — registros recentes da nossa comunidade.
          </p>
          {dia.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">
              Em breve novos eventos por aqui.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dia.map((e) => (
                <article
                  key={e.id}
                  className="rounded-2xl bg-card border border-border overflow-hidden shadow-[var(--shadow-soft)]"
                >
                  <div className="aspect-[16/10] bg-secondary overflow-hidden">
                    {e.image ? (
                      <img src={e.image} alt={e.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full gradient-hero" />
                    )}
                  </div>
                  <div className="p-6">
                    {e.event_date && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {e.event_date.split("-").reverse().join("/")}
                      </div>
                    )}
                    <h3 className="mt-2 font-display text-xl text-primary">{e.title}</h3>
                    {e.description && (
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                        {e.description}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
