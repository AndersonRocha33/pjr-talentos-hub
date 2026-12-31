import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Heart, Sparkles, BookOpen, Users, Award, Quote } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/whatsapp";
import { SEGMENTS, MAIN_EVENTS, TESTIMONIALS } from "@/lib/site-data";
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

  useEffect(() => {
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
      {/* HERO */}
      <section className="relative overflow-hidden gradient-hero text-primary-foreground">
        <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(circle_at_2px_2px,white_1.5px,transparent_0)] [background-size:28px_28px]" />
        <div className="container relative mx-auto px-4 md:px-6 py-20 md:py-28 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[var(--gold)] border border-white/15">
              <Sparkles className="h-3.5 w-3.5" /> Matrículas abertas
            </span>
            <h1 className="mt-6 font-display text-4xl md:text-6xl font-semibold leading-[1.05]">
              Colégio PJR <br />
              <span className="text-gradient-gold">Lapidamos Talentos</span>
            </h1>
            <p className="mt-5 text-base md:text-lg text-primary-foreground/80 max-w-xl leading-relaxed">
              Há décadas formando crianças e jovens com tradição, valores cristãos e excelência
              pedagógica.{" "}
              <em className="text-[var(--gold)] not-italic">Educar é conduzir com amor.</em>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={whatsappLink()} target="_blank" rel="noreferrer">
                <Button variant="hero" size="xl">
                  Quero matricular meu filho <ArrowRight className="h-4 w-4" />
                </Button>
              </a>
              <Link to="/sobre">
                <Button variant="outlineLight" size="xl">
                  Conheça a escola
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-6 text-sm text-primary-foreground/70">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[var(--gold)]" /> Tradição e excelência
              </div>
              <div className="hidden md:flex items-center gap-2">
                <Heart className="h-4 w-4 text-[var(--gold)]" /> Acolhimento familiar
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-[4/5] rounded-3xl bg-gradient-to-br from-white/10 to-white/0 border border-white/15 shadow-[var(--shadow-elegant)] backdrop-blur-sm grid place-items-center overflow-hidden">
              <div className="text-center px-8">
                <div className="mx-auto h-24 w-24 rounded-full grid place-items-center bg-[var(--gold)]/15 border border-[var(--gold)]/30 mb-6">
                  <BookOpen className="h-10 w-10 text-[var(--gold)]" />
                </div>
                <p className="font-display text-2xl text-[var(--gold)] mb-2">
                  Educar é conduzir com amor
                </p>
                <p className="text-sm text-primary-foreground/70 max-w-xs mx-auto">
                  Formação integral: mente, coração e caráter.
                </p>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 hidden md:flex items-center gap-3 rounded-2xl bg-background text-foreground p-4 shadow-[var(--shadow-elegant)] border border-border">
              <div className="grid h-10 w-10 place-items-center rounded-full gradient-gold text-primary">
                <Users className="h-5 w-5" />
              </div>
              <div className="text-sm">
                <div className="font-semibold">+1.200 famílias</div>
                <div className="text-xs text-muted-foreground">confiam no PJR</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SOBRE RESUMO */}
      <section className="container mx-auto px-4 md:px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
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
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--gold)] shrink-0" />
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
            {[
              { v: "30+", l: "anos de história" },
              { v: "100%", l: "aprovação no Médio" },
              { v: "3", l: "segmentos completos" },
              { v: "+1.2k", l: "famílias atendidas" },
            ].map((s) => (
              <div
                key={s.l}
                className="rounded-2xl bg-card border border-border p-6 shadow-[var(--shadow-soft)]"
              >
                <div className="font-display text-3xl text-primary">{s.v}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEGMENTOS */}
      <section className="bg-secondary/40 py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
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
                className="group rounded-2xl bg-card border border-border p-7 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-1 transition-all"
              >
                <div className="text-xs uppercase tracking-wider text-[var(--gold)] font-semibold">
                  {s.age}
                </div>
                <h3 className="mt-2 font-display text-2xl text-primary">{s.title}</h3>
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
            <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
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
          {MAIN_EVENTS.slice(0, 8).map((e) => (
            <div
              key={e.title}
              className="rounded-xl bg-card border border-border p-5 hover:border-[var(--gold)]/60 transition-colors"
            >
              <div className="text-xs font-semibold text-[var(--gold)] uppercase tracking-wider">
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
              <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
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

      {/* DEPOIMENTOS */}
      <section className="container mx-auto px-4 md:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
            Famílias PJR
          </span>
          <h2 className="mt-3 font-display text-3xl md:text-4xl text-primary">
            Quem vive a escola, recomenda
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl bg-card border border-border p-7 shadow-[var(--shadow-soft)]"
            >
              <Quote className="h-7 w-7 text-[var(--gold)]" />
              <p className="mt-4 text-foreground/80 leading-relaxed italic">“{t.quote}”</p>
              <div className="mt-5 text-sm font-semibold text-primary">{t.name}</div>
            </div>
          ))}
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
