import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/posts/")({
  component: PostsList,
});

type Post = {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  featured: boolean;
  created_at: string;
};

function PostsList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("posts")
      .select("id,title,slug,published,featured,created_at")
      .order("created_at", { ascending: false });
    setPosts(data ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!confirm("Excluir esta postagem?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", id).select("id").single();
    if (error) return toast.error("Operação indisponível. Confira sua sessão.");
    toast.success("Postagem excluída");
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl text-primary">Postagens</h1>
          <p className="text-muted-foreground text-sm mt-1">Gerencie o blog / dia a dia.</p>
        </div>
        <Link to="/admin/posts/$id" params={{ id: "novo" }}>
          <Button variant="hero">
            <Plus className="h-4 w-4" /> Nova postagem
          </Button>
        </Link>
      </div>

      <div className="rounded-2xl bg-card border border-border overflow-hidden">
        {loading ? (
          <div className="p-8 text-muted-foreground">Carregando…</div>
        ) : posts.length === 0 ? (
          <div className="p-8 text-muted-foreground text-center">Nenhuma postagem ainda.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-foreground/70">
              <tr>
                <th className="text-left px-5 py-3 font-medium">Título</th>
                <th className="text-left px-5 py-3 font-medium hidden md:table-cell">Data</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="text-right px-5 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-5 py-3">
                    <div className="font-medium text-primary flex items-center gap-2">
                      {p.featured && (
                        <Star className="h-3.5 w-3.5 text-[var(--highlight)] fill-[var(--highlight)]" />
                      )}
                      {p.title}
                    </div>
                    <div className="text-xs text-muted-foreground">/{p.slug}</div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground hidden md:table-cell">
                    {new Date(p.created_at).toLocaleDateString("pt-BR")}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs ${p.published ? "bg-green-100 text-green-800" : "bg-muted text-muted-foreground"}`}
                    >
                      {p.published ? "Publicado" : "Rascunho"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Link to="/admin/posts/$id" params={{ id: p.id }}>
                        <Button size="icon" variant="ghost">
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button size="icon" variant="ghost" onClick={() => remove(p.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
