import { uploadPublicImage } from "@/lib/media";
import { publication } from "@/lib/media-validation";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Upload } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/posts/$id")({
  component: PostEditor,
});

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function PostEditor() {
  const { id } = Route.useParams();
  const isNew = id === "novo";
  const [customSlug, setCustomSlug] = useState(false);
  const nav = useNavigate();
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image: "",
    published: true,
    featured: false,
  });

  useEffect(() => {
    if (isNew) return;
    supabase
      .from("posts")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) {
          toast.error("Postagem não encontrada");
          nav({ to: "/admin/posts" });
          return;
        }
        setForm({
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt ?? "",
          content: data.content,
          cover_image: data.cover_image ?? "",
          published: data.published,
          featured: data.featured,
        });
        setLoading(false);
      });
  }, [id, isNew, nav]);

  async function uploadImage(file: File) {
    if (
      !window.confirm("Esta imagem ficará pública imediatamente. O colégio autorizou a publicação?")
    )
      return;
    try {
      const url = await uploadPublicImage(file, "posts");
      setForm((f) => ({ ...f, cover_image: url }));
      toast.success("Imagem enviada");
    } catch {
      toast.error("Use PNG, JPEG ou WebP de até 5 MB e confira sua sessão.");
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const slug = form.slug || slugify(form.title);
    const payload = { ...form, slug };
    try {
      if (!publication.safeParse(payload).success) {
        toast.error("Confira o título e o endereço da publicação.");
        return;
      }
      if (isNew) {
        const { data: u } = await supabase.auth.getUser();
        const { error } = await supabase
          .from("posts")
          .insert({ ...payload, author_id: u.user?.id });
        if (error) throw error;
        toast.success("Postagem criada");
      } else {
        const { error } = await supabase
          .from("posts")
          .update(payload)
          .eq("id", id)
          .select("id")
          .single();
        if (error) throw error;
        toast.success("Postagem atualizada");
      }
      nav({ to: "/admin/posts" });
    } catch {
      toast.error("Falha ao salvar. Confira os dados e a sessão.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="text-muted-foreground">Carregando…</div>;

  return (
    <div>
      <Link
        to="/admin/posts"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>
      <h1 className="font-display text-3xl text-primary mb-6">
        {isNew ? "Nova postagem" : "Editar postagem"}
      </h1>

      <form onSubmit={save} className="grid lg:grid-cols-3 gap-6 max-w-5xl">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <Label>Título</Label>
            <Input
              required
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                  slug: isNew && !customSlug ? slugify(e.target.value) : form.slug,
                })
              }
            />
          </div>
          <div>
            <Label>Slug (URL)</Label>
            <Input
              value={form.slug}
              onChange={(e) => {
                setCustomSlug(!!e.target.value);
                setForm({ ...form, slug: e.target.value });
              }}
              onBlur={() => setForm((current) => ({ ...current, slug: slugify(current.slug) }))}
            />
          </div>
          <div>
            <Label>Resumo</Label>
            <Textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            />
          </div>
          <div>
            <Label>Conteúdo</Label>
            <Textarea
              required
              rows={14}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl bg-card border border-border p-5">
            <Label>Imagem de capa</Label>
            {form.cover_image && (
              <img
                src={form.cover_image}
                alt=""
                className="mx-auto mt-2 block h-auto w-auto max-w-full object-contain"
              />
            )}
            <label className="mt-3 inline-flex items-center gap-2 text-sm cursor-pointer text-primary hover:underline">
              <Upload className="h-4 w-4" /> Enviar imagem
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
              />
            </label>
          </div>

          <div className="rounded-2xl bg-card border border-border p-5 space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="pub">Publicado</Label>
              <Switch
                id="pub"
                checked={form.published}
                onCheckedChange={(v) => setForm({ ...form, published: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="feat">Destaque</Label>
              <Switch
                id="feat"
                checked={form.featured}
                onCheckedChange={(v) => setForm({ ...form, featured: v })}
              />
            </div>
          </div>

          <Button type="submit" variant="hero" size="lg" className="w-full" disabled={saving}>
            {saving ? "Salvando…" : "Salvar"}
          </Button>
        </aside>
      </form>
    </div>
  );
}
