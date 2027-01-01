import { createFileRoute } from "@tanstack/react-router";
import { whatsappLink } from "@/lib/whatsapp";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Heart, Target, Eye, BookOpen } from "lucide-react";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre o Colégio PJR | Padre João da Rocha" },
      {
        name: "description",
        content:
          "Conheça a história, missão, visão e valores do Colégio PJR. Mais de 30 anos lapidando talentos com amor e excelência.",
      },
      { property: "og:title", content: "Sobre o Colégio PJR" },
      { property: "og:description", content: "História, missão, visão e proposta pedagógica." },
    ],
  }),
  component: SobrePage,
});

function SobrePage() {
  return (
    <SiteLayout>
      <section className="gradient-hero text-primary-foreground py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--gold)] font-semibold">
            Sobre nós
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">
            Uma história construída com fé, dedicação e amor pela educação
          </h1>
          <p className="mt-5 text-primary-foreground/80 text-lg leading-relaxed">
            Inspirados no legado do Padre João da Rocha, formamos gerações com base sólida em
            conhecimento, valores e respeito ao ser humano.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-20 max-w-4xl">
        <h2 className="font-display text-3xl text-primary">Nossa história</h2>
        <div className="mt-6 space-y-5 text-foreground/80 leading-relaxed">
          <p>
            O Colégio Padre João da Rocha foi fundado com o propósito de oferecer uma educação que
            integra excelência acadêmica e formação humana cristã. Desde os primeiros anos,
            abraçamos famílias que buscam mais do que conteúdo: buscam um ambiente onde seus filhos
            sejam verdadeiramente acolhidos, conhecidos e desafiados a crescer.
          </p>
          <p>
            Ao longo das décadas, ampliamos nossos segmentos, modernizamos nossa estrutura e
            atualizamos nossa proposta pedagógica — sem nunca perder a essência: o cuidado
            individual com cada aluno e o compromisso com a verdade, a beleza e o bem.
          </p>
          <p>
            Hoje, o PJR é referência em formação integral, oferecendo Educação Infantil, Ensino
            Fundamental e Ensino Médio com resultados consistentes em vestibulares e, sobretudo, na
            vida.
          </p>
        </div>
      </section>

      <section className="bg-secondary/40 py-20">
        <div className="container mx-auto px-4 md:px-6 grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Target,
              title: "Missão",
              text: "Promover educação de excelência alicerçada em valores cristãos, formando pessoas íntegras, autônomas e comprometidas com a sociedade.",
            },
            {
              icon: Eye,
              title: "Visão",
              text: "Ser referência em educação humanizada e inovadora, reconhecida pela qualidade pedagógica e pelo cuidado com cada aluno.",
            },
            {
              icon: Heart,
              title: "Valores",
              text: "Amor, ética, respeito, responsabilidade, fé, excelência, acolhimento e formação integral.",
            },
          ].map((b) => (
            <div
              key={b.title}
              className="rounded-2xl bg-card border border-border p-7 shadow-[var(--shadow-soft)]"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl gradient-gold text-primary mb-4">
                <b.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl text-primary">{b.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{b.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-20 max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground">
            <BookOpen className="h-5 w-5" />
          </div>
          <h2 className="font-display text-3xl text-primary">Proposta pedagógica</h2>
        </div>
        <div className="space-y-5 text-foreground/80 leading-relaxed">
          <p>
            Trabalhamos com uma proposta sociointeracionista que valoriza o aluno como protagonista
            do seu aprendizado. Unimos o melhor do método tradicional — base sólida em leitura,
            escrita e cálculo — com práticas contemporâneas como projetos interdisciplinares,
            aprendizagem ativa e desenvolvimento socioemocional.
          </p>
          <p>
            Nosso currículo é cuidadosamente planejado para garantir continuidade entre os
            segmentos, respeitando o tempo e as características de cada faixa etária. A avaliação é
            processual e formativa, com feedback contínuo às famílias.
          </p>
        </div>
        <div className="mt-10">
          <Button variant="hero" size="lg" asChild>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              Quero matricular meu filho
            </a>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
