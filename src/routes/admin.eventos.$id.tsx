import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Upload } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/eventos/$id")({
  component: EventEditor,
});

function EventEditor() {
  const { id } = Route.useParams();
  const isNew = id === "novo";
  const nav = useNavigate();
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    event_date: "",
    category: "dia_a_dia" as "principal" | "dia_a_dia",
    image: "",
    featured: false,
  });

  useEffect(() => {
    if (isNew) return;
    supabase.from("events").select("*").eq("id", id).maybeSingle().then(({ data, error }) => {
      if (error || !data) { toast.error("Evento não encontrado"); nav({ to: "/admin/eventos" }); return; }
      setForm({
        title: data.title, description: data.description ?? "",
        event_date: data.event_date ?? "", category: data.category as "principal" | "dia_a_dia",
        image: data.image ?? "", featured: data.featured,
      });
      setLoading(false);
    });
  }, [id, isNew, nav]);

  async function uploadImage(file: File) {
    const ext = file.name.split(".").pop();
    const path = `events/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("media").upload(path, file);
    if (error) { toast.error(error.message); return; }
    const { data } = supabase.storage.from("media").getPublicUrl(path);
    setForm((f) => ({ ...f, image: data.publicUrl }));
    toast.success("Imagem enviada");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, event_date: form.event_date || null };
    try {
      if (isNew) {
        const { error } = await supabase.from("events").insert(payload);
        if (error) throw error;
        toast.success("Evento criado");
      } else {
        const { error } = await supabase.from("events").update(payload).eq("id", id);
        if (error) throw error;
        toast.success("Evento atualizado");
      }
      nav({ to: "/admin/eventos" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="text-muted-foreground">Carregando…</div>;

  return (
    <div>
      <Link to="/admin/eventos" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary mb-4">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </Link>
      <h1 className="font-display text-3xl text-primary mb-6">{isNew ? "Novo evento" : "Editar evento"}</h1>

      <form onSubmit={save} className="grid lg:grid-cols-3 gap-6 max-w-5xl">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <Label>Título</Label>
            <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <Label>Descrição</Label>
            <Textarea rows={6} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Data</Label>
              <Input type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
            </div>
            <div>
              <Label>Categoria</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as "principal" | "dia_a_dia" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="dia_a_dia">Dia a dia</SelectItem>
                  <SelectItem value="principal">Principal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl bg-card border border-border p-5">
            <Label>Imagem</Label>
            {form.image && <img src={form.image} alt="" className="mt-2 rounded-lg w-full aspect-video object-cover" />}
            <label className="mt-3 inline-flex items-center gap-2 text-sm cursor-pointer text-primary hover:underline">
              <Upload className="h-4 w-4" /> Enviar imagem
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
            </label>
          </div>

          <div className="rounded-2xl bg-card border border-border p-5">
            <div className="flex items-center justify-between">
              <Label htmlFor="feat">Destaque</Label>
              <Switch id="feat" checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} />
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
