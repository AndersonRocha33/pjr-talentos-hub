import crest from "@/assets/brasao-pjr.jpg";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Star,
  Instagram,
  Images,
  CalendarDays,
  Newspaper,
  BookOpen,
  MessageCircle,
} from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/whatsapp";
import { SEGMENTS } from "@/lib/site-data";
import { fixedCalendar, fixedIds } from "@/lib/calendar";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  component: HomePage,
});

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  created_at: string;
};

function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [calendar, setCalendar] = useState(() => fixedCalendar([]));

  useEffect(() => {
    supabase
      .from("events")
      .select("id,title,description,event_date")
      .in("id", fixedIds)
      .then(({ data }) => {
        if (data) setCalendar(fixedCalendar(data));
      });
    supabase
      .from("posts")
      .select("id,title,slug,excerpt,cover_image,created_at")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => setPosts(data ?? []));
  }, []);

  return (
    <SiteLayout>
      <section className="gradient-hero pjr-poster relative overflow-hidden text-white">
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-6 py-12 md:grid-cols-[1.2fr_1fr] md:px-10 md:py-20 xl:py-24">
          <div className="relative z-10">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em]">
              <span aria-hidden="true" className="h-0.5 w-8 bg-white" />
              Colégio Padre João da Rocha
            </div>
            <h1 className="mt-6 font-display text-[clamp(2.25rem,5.3vw,4.65rem)] font-black uppercase leading-[1.02] tracking-[-0.045em]">
              Educar é<br />
              conduzir
              <br />
              com amor<span className="text-white/75">.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed md:text-lg">
              Da Educação Infantil ao Ensino Médio, unimos conhecimento, valores cristãos e
              acolhimento.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Button variant="hero" size="lg" className="rounded-full px-6 font-bold" asChild>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                  Matrículas abertas <ArrowRight />
                </a>
              </Button>
              <Link to="/sobre" className="text-sm font-semibold underline underline-offset-4">
                Conheça a escola
              </Link>
            </div>
          </div>
          <div
            className="pjr-seal relative mx-auto hidden aspect-square w-[min(34vw,420px)] place-items-center rounded-full bg-white md:grid"
            aria-hidden="true"
          >
            <div className="flex flex-col items-center gap-3">
              <img
                src={crest}
                width="150"
                height="150"
                alt=""
                className="w-[clamp(120px,14vw,184px)]"
              />
              <div className="font-display text-[clamp(1rem,1.7vw,1.5rem)] font-black uppercase tracking-tight text-[#142644]">
                Lapidamos talentos
              </div>
              <div className="flex gap-2 text-primary">
                {[1, 2, 3].map((i) => (
                  <Star key={i} size={15} fill="currentColor" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <nav
        id="destaques-pjr"
        aria-label="Destaques do colégio"
        className="border-b border-border bg-white"
      >
        <div className="mx-auto grid max-w-4xl grid-cols-3 gap-y-5 px-3 py-7 sm:grid-cols-6">
          {(
            [
              { label: "Ensino", to: "/segmentos", icon: BookOpen },
              { label: "Eventos", to: "/eventos", icon: CalendarDays },
              { label: "Dia a dia", to: "/blog", icon: Newspaper },
              { label: "Galeria", to: "/galeria", icon: Images },
              { label: "Contato", to: "/contato", icon: MessageCircle },
            ] as const
          ).map((item) => (
            <Link key={item.to} to={item.to} className="pjr-story">
              <span>
                <item.icon />
              </span>
              {item.label}
            </Link>
          ))}
          <a
            href="https://www.instagram.com/colegio_pjr/"
            target="_blank"
            rel="noopener noreferrer"
            className="pjr-story"
          >
            <span>
              <Instagram />
            </span>
            Instagram
          </a>
        </div>
      </nav>
      {/* SOBRE RESUMO */}
      <section className="container mx-auto px-4 md:px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
              Sobre a escola
            </span>
            <h2 className="mt-3 font-display text-3xl md:text-4xl text-primary">
              Uma escola que forma para a vida
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              O Colégio Padre João da Rocha nasceu do desejo de oferecer uma educação que une
              conhecimento e formação humana. Aqui, cada aluno é único e recebe atenção
              individualizada para desenvolver todo o seu potencial.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                "Proposta pedagógica sólida e atualizada",
                "Equipe docente experiente e acolhedora",
                "Ambiente seguro, familiar e inspirador",
              ].map((i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--highlight)] shrink-0" />
                  <span className="text-foreground/80">{i}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Link to="/sobre">
                <Button variant="default">Saiba mais sobre nós</Button>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {(
              [
                { title: "Eventos", detail: "Veja o calendário escolar", to: "/eventos" },
                { title: "Galeria", detail: "Conheça a escola em fotos", to: "/galeria" },
                { title: "Dia a dia", detail: "Leia as novidades", to: "/blog" },
                { title: "Visite o PJR", detail: "Fale com a secretaria", to: "/contato" },
              ] as const
            ).map((s) => (
              <Link
                to={s.to}
                key={s.to}
                className="min-w-0 rounded-2xl bg-card border border-border p-3 sm:p-6 shadow-[var(--shadow-soft)] hover:border-[var(--highlight)]"
              >
                <div className="font-display text-lg sm:text-2xl text-primary">{s.title}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.detail}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SEGMENTOS */}
      <section className="bg-secondary/40 py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
              Segmentos
            </span>
            <h2 className="mt-3 font-display text-3xl md:text-4xl text-primary">
              Da Educação Infantil ao Ensino Médio
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {SEGMENTS.map((s) => (
              <Link
                key={s.slug}
                to="/segmentos"
                hash={s.slug}
                className="group rounded-2xl bg-card border border-border p-7 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-1 transition-all"
              >
                <div className="md:min-h-4 text-xs uppercase tracking-wider text-[var(--highlight)] font-semibold">
                  {s.age}
                </div>
                <h3 className="md:mt-2 font-display text-2xl text-primary">{s.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {s.description}
                </p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary group-hover:gap-2.5 transition-all">
                  Conhecer <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* EVENTOS PRINCIPAIS */}
      <section className="container mx-auto px-4 md:px-6 py-20">
        <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
              Eventos
            </span>
            <h2 className="mt-3 font-display text-3xl md:text-4xl text-primary">
              Datas que marcam o ano letivo
            </h2>
          </div>
          <Link to="/eventos">
            <Button variant="outline">Ver todos</Button>
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {calendar.slice(0, 8).map((e) => (
            <div
              key={e.id}
              className="rounded-xl bg-card border border-border p-5 hover:border-[var(--highlight)]/60 transition-colors"
            >
              <div className="text-xs font-semibold text-[var(--highlight)] uppercase tracking-wider">
                {e.month}
              </div>
              <h3 className="mt-2 font-display text-lg text-primary">{e.title}</h3>
              <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{e.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ÚLTIMAS POSTAGENS */}
      <section className="bg-secondary/40 py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
            <div>
              <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
                Dia a dia
              </span>
              <h2 className="mt-3 font-display text-3xl md:text-4xl text-primary">
                Últimas postagens
              </h2>
            </div>
            <Link to="/blog">
              <Button variant="outline">Ver tudo</Button>
            </Link>
          </div>
          {posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">
              Em breve novidades do nosso dia a dia.
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {posts.map((p) => (
                <Link
                  key={p.id}
                  to="/blog/$slug"
                  params={{ slug: p.slug }}
                  className="group rounded-2xl bg-card border border-border overflow-hidden shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] transition-all"
                >
                  <div className="aspect-[16/10] bg-secondary overflow-hidden">
                    {p.cover_image ? (
                      <img
                        src={p.cover_image}
                        alt={p.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="h-full w-full gradient-hero" />
                    )}
                  </div>
                  <div className="p-6">
                    <div className="text-xs text-muted-foreground">
                      {new Date(p.created_at).toLocaleDateString("pt-BR")}
                    </div>
                    <h3 className="mt-2 font-display text-xl text-primary line-clamp-2">
                      {p.title}
                    </h3>
                    {p.excerpt && (
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{p.excerpt}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA MATRÍCULA */}
      <section className="container mx-auto px-4 md:px-6 pb-20">
        <div className="rounded-3xl gradient-hero text-primary-foreground p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.08] bg-[radial-gradient(circle_at_2px_2px,white_1.5px,transparent_0)] [background-size:28px_28px]" />
          <div className="relative">
            <h2 className="font-display text-3xl md:text-4xl">Venha fazer parte da família PJR</h2>
            <p className="mt-3 text-primary-foreground/80 max-w-xl mx-auto">
              Agende uma visita ou tire suas dúvidas pelo WhatsApp. Será um prazer recebê-lo.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a href={whatsappLink()} target="_blank" rel="noreferrer">
                <Button variant="hero" size="xl">
                  Falar no WhatsApp
                </Button>
              </a>
              <Link to="/contato">
                <Button variant="outlineLight" size="xl">
                  Outros contatos
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
