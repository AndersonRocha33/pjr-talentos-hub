import { createFileRoute, Link, Outlet, useMatch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Dia a Dia — Colégio PJR" },
      {
        name: "description",
        content: "Postagens, novidades e momentos do cotidiano do Colégio Padre João da Rocha.",
      },
      { property: "og:title", content: "Dia a Dia — Colégio PJR" },
    ],
  }),
  component: BlogPage,
});

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  created_at: string;
};

function BlogPage() {
  const detail = useMatch({ from: "/blog/$slug", shouldThrow: false });
  return detail ? <Outlet /> : <PostList />;
}

function PostList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("posts")
      .select("id,title,slug,excerpt,cover_image,created_at")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setPosts(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <SiteLayout>
      <section className="gradient-hero text-primary-foreground py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <span className="text-xs uppercase tracking-[0.25em] text-[var(--highlight)] font-semibold">
            Blog
          </span>
          <h1 className="mt-3 font-display text-4xl md:text-5xl">Dia a dia do PJR</h1>
          <p className="mt-5 text-primary-foreground/80 text-lg">
            Histórias, conquistas e momentos da nossa comunidade escolar.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-6 py-16">
        {loading ? (
          <p className="text-muted-foreground">Carregando…</p>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center text-muted-foreground">
            Em breve as primeiras postagens.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p) => (
              <Link
                key={p.id}
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="group rounded-2xl bg-card border border-border overflow-hidden shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elegant)] hover:-translate-y-1 transition-all"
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
                  <h2 className="mt-2 font-display text-xl text-primary line-clamp-2">{p.title}</h2>
                  {p.excerpt && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.excerpt}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
