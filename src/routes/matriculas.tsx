import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/whatsapp";
import { CheckCircle2, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/matriculas")({
  head: () => ({
    meta: [
      { title: "Matrículas Abertas — Colégio PJR" },
      {
        name: "description",
        content:
          "Matricule seu filho no Colégio PJR. Fale com a secretaria pelo WhatsApp e tire todas as suas dúvidas.",
      },
      { property: "og:title", content: "Matrículas — Colégio PJR" },
    ],
  }),
  component: MatriculasPage,
});

function MatriculasPage() {
  return (
    <SiteLayout>
      <section className="gradient-hero text-primary-foreground py-24">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
            Matrículas Abertas
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-6xl">Garanta a vaga do seu filho</h1>
          <p className="mt-6 text-primary-foreground/80 text-lg leading-relaxed">
            Da Educação Infantil ao Ensino Médio. Educação que une excelência acadêmica e formação
            humana.
          </p>
          <div className="mt-10">
            <a href={whatsappLink()} target="_blank" rel="noreferrer">
              <Button variant="hero" size="xl">
                <MessageCircle className="h-5 w-5" /> Conversar pelo WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-20 max-w-3xl">
        <h2 className="font-display text-3xl text-primary text-center">Por que escolher o PJR?</h2>
        <ul className="mt-10 grid sm:grid-cols-2 gap-5">
          {[
            "Tradição e experiência em educação básica",
            "Acompanhamento individualizado de cada aluno",
            "Ambiente acolhedor, seguro e familiar",
            "Excelente desempenho em vestibulares",
            "Formação humana e cristã",
            "Equipe docente qualificada",
          ].map((b) => (
            <li
              key={b}
              className="flex items-start gap-3 rounded-xl bg-card border border-border p-5"
            >
              <CheckCircle2 className="h-5 w-5 text-[var(--gold)] shrink-0 mt-0.5" />
              <span className="text-sm text-foreground/80">{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-14 rounded-3xl gradient-hero text-primary-foreground p-10 text-center">
          <h3 className="font-display text-2xl">Pronto para dar o próximo passo?</h3>
          <p className="mt-2 text-primary-foreground/80">
            Nossa equipe está à disposição para receber sua família.
          </p>
          <a href={whatsappLink()} target="_blank" rel="noreferrer" className="inline-block mt-6">
            <Button variant="hero" size="xl">
              Falar agora no WhatsApp
            </Button>
          </a>
        </div>
      </section>
    </SiteLayout>
  );
}
