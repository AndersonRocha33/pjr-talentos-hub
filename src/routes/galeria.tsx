import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/galeria")({
  head: () => ({
    meta: [
      { title: "Galeria — Colégio PJR" },
      {
        name: "description",
        content: "Galeria de fotos dos eventos e do dia a dia do Colégio Padre João da Rocha.",
      },
    ],
  }),
  component: GaleriaPage,
});

type Event = { id: string; title: string; image: string | null };

function GaleriaPage() {
  const [items, setItems] = useState<Event[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  useEffect(() => {
    supabase
      .from("events")
      .select("id,title,image")
      .not("image", "is", null)
      .neq("image", "")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        setItems((data ?? []).filter((item) => item.image?.trim()));
        setStatus(error ? "error" : "ready");
      });
  }, []);

  return (
    <SiteLayout>
      <section className="gradient-hero text-primary-foreground py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
            Galeria
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">Momentos que ficam para sempre</h1>
        </div>
      </section>
      <section className="container mx-auto px-4 md:px-6 py-16">
        {status !== "ready" ? (
          <p role="status">
            {status === "loading"
              ? "Carregando fotos…"
              : "Não foi possível carregar as fotos. Atualize a página."}
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center text-muted-foreground">
            Em breve novas fotos.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 [column-fill:_balance]">
            {items.map((it) => (
              <figure
                key={it.id}
                className="mb-4 break-inside-avoid rounded-2xl overflow-hidden border border-border bg-card shadow-[var(--shadow-soft)]"
              >
                {it.image && (
                  <img
                    src={it.image}
                    alt={it.title}
                    className="w-full object-cover"
                    loading="lazy"
                  />
                )}
                <figcaption className="p-3 text-xs text-muted-foreground">{it.title}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
