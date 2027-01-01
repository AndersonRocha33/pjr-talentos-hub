import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/blog/$slug")({
  component: PostPage,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container mx-auto px-4 py-32 text-center">
        <h1 className="font-display text-3xl text-primary">Postagem não encontrada</h1>
        <Link to="/blog" className="mt-4 inline-block text-primary underline">
          Voltar ao blog
        </Link>
      </div>
    </SiteLayout>
  ),
});

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  created_at: string;
};

function PostPage() {
  const { slug } = Route.useParams();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    supabase
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) setMissing(true);
        else setPost(data as Post);
        setLoading(false);
      });
  }, [slug]);

  if (loading)
    return (
      <SiteLayout>
        <div className="container mx-auto px-4 py-20">Carregando…</div>
      </SiteLayout>
    );
  if (missing || !post) {
    throw notFound();
  }

  return (
    <SiteLayout>
      <article className="container mx-auto px-4 md:px-6 py-16 max-w-3xl">
        <Link
          to="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
        <div className="text-xs text-muted-foreground">
          {new Date(post.created_at).toLocaleDateString("pt-BR")}
        </div>
        <h1 className="mt-2 font-display text-4xl md:text-5xl text-primary">{post.title}</h1>
        {post.excerpt && (
          <p className="mt-4 text-lg text-muted-foreground leading-relaxed">{post.excerpt}</p>
        )}
        {post.cover_image && (
          <img
            src={post.cover_image}
            alt={post.title}
            className="mx-auto mt-8 block h-auto w-auto max-w-full object-contain"
          />
        )}
        <div className="mt-8 prose prose-lg max-w-none text-foreground/85 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </div>
      </article>
    </SiteLayout>
  );
}
