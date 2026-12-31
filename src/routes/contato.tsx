import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/whatsapp";
import { Instagram, Facebook, MapPin, MessageCircle, Phone } from "lucide-react";

export const Route = createFileRoute("/contato")({
  head: () => ({
    meta: [
      { title: "Contato — Colégio PJR" },
      {
        name: "description",
        content:
          "Fale com o Colégio PJR pelo WhatsApp, Instagram ou Facebook. Endereço e localização no mapa.",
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
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
            Contato
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">Fale com a gente</h1>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-16 grid lg:grid-cols-2 gap-10">
        <div className="space-y-5">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--gold)]/60 transition-colors"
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
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--gold)]/60 transition-colors"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl gradient-gold text-primary">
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
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--gold)]/60 transition-colors"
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
            className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5 hover:border-[var(--gold)]/60 transition-colors"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Facebook className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Facebook</div>
              <div className="font-semibold text-primary">/LapidamosTalentos</div>
            </div>
          </a>
          <div className="flex items-center gap-4 rounded-2xl bg-card border border-border p-5">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary text-primary">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Endereço</div>
              <div className="font-semibold text-primary">Fortaleza — CE</div>
              <div className="text-xs text-muted-foreground">
                (endereço completo a ser informado)
              </div>
            </div>
          </div>
          <a href={whatsappLink()} target="_blank" rel="noreferrer">
            <Button variant="hero" size="lg" className="w-full">
              Falar no WhatsApp
            </Button>
          </a>
        </div>

        <div className="rounded-2xl overflow-hidden border border-border bg-card min-h-[400px]">
          <iframe
            title="Localização Colégio PJR"
            src="https://www.google.com/maps?q=Fortaleza,+CE&output=embed"
            className="w-full h-full min-h-[400px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </SiteLayout>
  );
}
