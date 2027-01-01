import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { InquiryForm } from "@/components/InquiryForm";
import { LOCATION_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { Instagram, Facebook, MapPin, MessageCircle, Phone } from "lucide-react";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — Colégio PJR" },
      {
        name: "description",
        content:
          "Fale com a secretaria do Colégio PJR, peça a localização da escola e agende uma visita.",
      },
      { property: "og:title", content: "Contato — Colégio PJR" },
    ],
  }),
  component: ContatoPage,
});

function ContatoPage() {
  return (
    <SiteLayout>
      <section className="gradient-hero text-primary-foreground py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
            Contato
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">Fale com a gente</h1>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-16 grid lg:grid-cols-2 gap-10">
        <div className="space-y-5">
          <a
            href={whatsappLink("Olá! Gostaria de falar com a secretaria do Colégio PJR.")}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--highlight)]/60 transition-colors"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--whatsapp)] text-white">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">WhatsApp</div>
              <div className="font-semibold text-primary">(85) 98956-6008</div>
            </div>
          </a>
          <a
            href="tel:+5585989566008"
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--highlight)]/60 transition-colors"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl gradient-highlight text-primary">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Telefone</div>
              <div className="font-semibold text-primary">(85) 98956-6008</div>
            </div>
          </a>
          <a
            href="https://www.instagram.com/colegio_pjr"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--highlight)]/60 transition-colors"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Instagram className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Instagram
              </div>
              <div className="font-semibold text-primary">@colegio_pjr</div>
            </div>
          </a>
          <a
            href="https://www.facebook.com/LapidamosTalentos/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--highlight)]/60 transition-colors"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Facebook className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Facebook</div>
              <div className="font-semibold text-primary">/LapidamosTalentos</div>
            </div>
          </a>
          <a
            href={whatsappLink(LOCATION_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--highlight)]/60"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Visite o colégio
              </div>
              <div className="font-semibold text-primary">Pedir localização pelo WhatsApp</div>
            </div>
          </a>
        </div>

        <div className="min-w-0 row-start-1 lg:col-start-2">
          <InquiryForm />
        </div>
        <section
          id="privacidade"
          className="lg:col-span-2 scroll-mt-24 space-y-3 rounded-2xl border border-border bg-card p-6 text-sm leading-relaxed"
        >
          <h2 className="font-display text-2xl text-primary">Privacidade no atendimento</h2>
          <p>
            Ao revisar a mensagem, o texto fica no seu navegador. Ao abrir o WhatsApp, o texto é
            compartilhado com o aplicativo. Você decide se quer enviá-lo à secretaria.
          </p>
          <p>
            Os links de matrícula abrem uma conversa no WhatsApp. A equipe pode registrar
            manualmente o nome e o telefone do responsável, a etapa de ensino e anotações para
            acompanhar o atendimento.
          </p>
          <p>
            Evite enviar documentos ou dados de alunos na primeira conversa. Para consultar,
            corrigir ou solicitar a exclusão de informações,{" "}
            <a
              className="font-medium text-primary underline"
              href={whatsappLink("Olá! Gostaria de falar com a secretaria sobre privacidade.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              fale com a secretaria
            </a>
            .
          </p>
        </section>
      </section>
    </SiteLayout>
  );
}
