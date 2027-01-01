import { createFileRoute } from "@tanstack/react-router";
import { whatsappLink } from "@/lib/whatsapp";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { SEGMENTS } from "@/lib/site-data";
import { Check } from "lucide-react";

export const Route = createFileRoute("/segmentos")({
  head: () => ({
    meta: [
      { title: "Segmentos de Ensino — Colégio PJR" },
      {
        name: "description",
        content:
          "Educação Infantil, Ensino Fundamental e Médio: conheça os segmentos do Colégio Padre João da Rocha.",
      },
      { property: "og:title", content: "Segmentos — Colégio PJR" },
      { property: "og:description", content: "Da Educação Infantil ao Ensino Médio." },
    ],
  }),
  component: SegmentosPage,
});

function SegmentosPage() {
  return (
    <SiteLayout>
      <section className="gradient-hero text-primary-foreground py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
            Segmentos
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">
            Da Educação Infantil ao Ensino Médio
          </h1>
          <p className="mt-5 text-primary-foreground/80 text-lg">
            Uma trajetória contínua, planejada para acompanhar o desenvolvimento integral de cada
            aluno.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-20 space-y-16">
        {SEGMENTS.map((s, idx) => (
          <div
            key={s.slug}
            id={s.slug}
            style={{ scrollMarginTop: "6rem" }}
            className={`grid lg:grid-cols-2 gap-10 items-center ${idx % 2 ? "lg:[&>div:first-child]:order-2" : ""}`}
          >
            <div>
              {s.age && (
                <span className="block mb-3 text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
                  {s.age}
                </span>
              )}
              <h2 className="font-display text-3xl md:text-4xl text-primary">{s.title}</h2>
              <p className="mt-5 text-foreground/80 leading-relaxed">{s.description}</p>
              <ul className="mt-6 space-y-3">
                {s.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-sm">
                    <span className="grid h-5 w-5 place-items-center rounded-full gradient-highlight text-primary shrink-0 mt-0.5">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="text-foreground/80">{h}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Button variant="hero" asChild>
                  <a
                    href={whatsappLink(
                      "Olá! Gostaria de informações sobre matrícula no Colégio PJR para " +
                        s.title +
                        ".",
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Matricular neste segmento
                  </a>
                </Button>
              </div>
            </div>
            <div className="aspect-[5/4] rounded-3xl gradient-hero relative overflow-hidden shadow-[var(--shadow-elegant)]">
              <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle_at_2px_2px,white_1.5px,transparent_0)] [background-size:28px_28px]" />
              <div className="relative h-full grid place-items-center text-center px-8">
                <div>
                  <div className="font-display text-2xl sm:text-4xl text-[var(--highlight)]">
                    {s.title}
                  </div>
                  {s.age && <div className="mt-2 text-primary-foreground/70 text-sm">{s.age}</div>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
