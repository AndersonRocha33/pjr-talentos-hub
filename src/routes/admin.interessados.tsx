import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { SEGMENTS } from "@/lib/site-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin/interessados")({ component: Leads });
type Lead = Tables<"enrollment_leads">;
const states = {
  novo: "Novo",
  contato: "Em atendimento",
  visita: "Visita agendada",
  matriculado: "Matriculado",
  encerrado: "Encerrado",
};
const options = Object.entries(states).map(([key, label]) => (
  <option key={key} value={key}>
    {label}
  </option>
));
const segments = SEGMENTS.map((s) => (
  <option key={s.slug} value={s.slug}>
    {s.title}
  </option>
));
const select = "block mt-1 w-full min-w-0 h-10 rounded-md border border-input bg-card px-2 text-sm";
const closed = (status: string) => status === "matriculado" || status === "encerrado";
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const phoneDigits = (s: string) => s.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Fortaleza" }).format(new Date());
const date = (s: string) => s.split("-").reverse().join("/");
function Leads() {
  const [records, setRecords] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState(false);
  const [version, reload] = useState(0);
  const [editing, edit] = useState<Lead | null | "new">(null);
  const [query, search] = useState("");
  const [status, filter] = useState("");
  const [segment, choose] = useState("");
  const [pending, setPending] = useState(false);
  const [limit, show] = useState(20);
  const [day, setDay] = useState(today);
  useEffect(() => {
    const timer = setInterval(() => setDay(today()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (editing) return;
    const refresh = () => {
      if (!document.hidden) reload((v) => v + 1);
    };
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [editing]);
  useEffect(() => {
    let active = true;
    async function load() {
      if (!version) setLoading(true);
      setFailure(false);
      const rows: Lead[] = [];
      while (active) {
        const { data, error } = await supabase
          .from("enrollment_leads")
          .select("*")
          .order("updated_at", { ascending: false })
          .order("id")
          .range(rows.length, rows.length + 199);
        if (!active) return;
        if (error) {
          setRecords([]);
          setFailure(true);
          setLoading(false);
          return;
        }
        rows.push(...data);
        if (data.length < 200) break;
      }
      if (active) {
        setRecords(rows);
        setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [version]);
  const due = (item: Lead) => item.follow_up !== null && item.follow_up <= day;
  const digits = phoneDigits(query);
  const results = records.filter(
    (item) =>
      (!status || item.status === status) &&
      (!segment || item.segment === segment) &&
      (!pending || due(item)) &&
      (normalize(item.contact_name).includes(normalize(query)) ||
        (digits && item.phone.includes(digits))),
  );
  if (pending) results.sort((a, b) => a.follow_up!.localeCompare(b.follow_up!));
  function reset() {
    search("");
    filter("");
    choose("");
    setPending(false);
    show(20);
  }
  function changed() {
    edit(null);
    reset();
    reload((v) => v + 1);
  }
  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-primary">Interessados em matrículas</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Pedidos do site e contatos da secretaria. A lista é atualizada a cada minuto.
          </p>
        </div>
        <Button variant="hero" disabled={failure || loading} onClick={() => edit("new")}>
          <Plus />
          Novo interessado
        </Button>
      </div>
      {loading ? (
        <p role="status">Carregando contatos…</p>
      ) : failure ? (
        <div role="alert" className="space-y-3">
          <p>Cadastro indisponível. Confira a sessão e a configuração do banco de dados.</p>
          <Button onClick={() => reload((v) => v + 1)}>Tentar novamente</Button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border bg-card p-4 space-y-4">
            <div className="grid gap-3 md:grid-cols-3 text-sm font-medium">
              <label>
                Buscar responsável
                <Input
                  className="mt-1 h-10"
                  type="search"
                  placeholder="Nome ou telefone"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <label>
                Filtrar por etapa
                <select className={select} value={segment} onChange={(e) => choose(e.target.value)}>
                  <option value="">Todas as etapas</option>
                  {segments}
                </select>
              </label>
              <label>
                Filtrar por situação
                <select className={select} value={status} onChange={(e) => filter(e.target.value)}>
                  <option value="">Todas as situações</option>
                  {options}
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={pending}
                  onChange={(e) => setPending(e.target.checked)}
                />{" "}
                Retornos de hoje e atrasados ({records.filter(due).length})
              </label>
              <Button size="sm" variant="ghost" onClick={reset}>
                Limpar filtros
              </Button>
              <Button size="sm" variant="outline" onClick={() => reload((v) => v + 1)}>
                Atualizar
              </Button>
            </div>
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {!records.length
              ? "Nenhum interessado cadastrado."
              : !results.length
                ? "Nenhum contato encontrado."
                : results.length + " de " + records.length + " contatos"}
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            {results.slice(0, limit).map((item) => (
              <article key={item.id} className="min-w-0 rounded-2xl bg-card p-5 border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl text-primary break-all">
                    {item.contact_name}
                  </h2>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    {states[item.status]}
                  </span>
                </div>
                <p className="text-sm">
                  {SEGMENTS.find((s) => s.slug === item.segment)?.title} ·{" "}
                  {item.phone.replace(/^(\d{2})(\d+)(\d{4})$/, "($1) $2-$3")}
                </p>
                {item.follow_up && (
                  <p className={due(item) ? "text-sm font-semibold text-destructive" : "text-sm"}>
                    {item.follow_up < day
                      ? "Retorno em atraso"
                      : item.follow_up === day
                        ? "Retorno hoje"
                        : "Próximo retorno"}{" "}
                    · {date(item.follow_up)}
                  </p>
                )}
                {item.notes && (
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words">
                    {item.notes}
                  </p>
                )}
                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={() => edit(item)}>
                    Editar
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={"https://wa.me/55" + item.phone}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle />
                      WhatsApp
                    </a>
                  </Button>
                </div>
              </article>
            ))}
          </div>
          {results.length > limit && (
            <Button variant="outline" onClick={() => show(limit + 20)}>
              Mostrar mais
            </Button>
          )}
        </>
      )}
      {editing && (
        <Editor
          item={editing === "new" ? null : editing}
          close={() => edit(null)}
          changed={changed}
        />
      )}
    </div>
  );
}

function Editor({
  item,
  close,
  changed,
}: {
  item: Lead | null;
  close: () => void;
  changed: () => void;
}) {
  const [status, setStatus] = useState<Lead["status"]>(item?.status ?? "novo");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(form: HTMLFormElement) {
    const fields = new FormData(form);
    const read = (key: string) => String(fields.get(key) ?? "").trim();
    const phone = phoneDigits(read("phone"));
    if (
      read("contact_name").length < 2 ||
      !/^[0-9 +().-]+$/.test(read("phone")) ||
      !/^[1-9]\d{9,10}$/.test(phone)
    ) {
      setError("Informe o nome e o telefone com DDD, com 10 ou 11 dígitos.");
      return;
    }
    const payload = {
      contact_name: read("contact_name"),
      phone,
      segment: read("segment") as Lead["segment"],
      status,
      follow_up: closed(status) ? null : read("follow_up") || null,
      notes: read("notes"),
    };
    setBusy(true);
    const table = supabase.from("enrollment_leads");
    const mutation = item
      ? table.update(payload).eq("id", item.id).eq("updated_at", item.updated_at)
      : table.insert(payload);
    const result = await mutation.select("id").single();
    setBusy(false);
    if (result.error) {
      setError(
        result.error.code === "23505"
          ? "Já existe um atendimento ativo para este telefone e etapa."
          : "Não foi possível salvar. Atualize a lista e confira se o registro mudou.",
      );
      return;
    }
    toast.success("Atendimento salvo");
    changed();
  }
  async function remove() {
    if (
      !item ||
      !window.confirm(
        "Excluir definitivamente este contato e suas anotações? Para manter o registro, use a situação Encerrado.",
      )
    )
      return;
    setBusy(true);
    const result = await supabase
      .from("enrollment_leads")
      .delete()
      .eq("id", item.id)
      .eq("updated_at", item.updated_at)
      .select("id")
      .single();
    setBusy(false);
    if (result.error) {
      setError("Não foi possível excluir. Atualize a lista e tente novamente.");
      return;
    }
    toast.success("Contato excluído");
    changed();
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] w-[94vw] overflow-y-auto">
        <DialogTitle>{item ? "Editar atendimento" : "Novo interessado"}</DialogTitle>
        <DialogDescription>
          Use somente os dados do responsável. Evite documentos e informações pessoais de alunos.
        </DialogDescription>
        <form
          className="space-y-4 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            void save(e.currentTarget);
          }}
        >
          <fieldset className="grid gap-3 min-w-0" disabled={busy}>
            <label>
              Nome do responsável
              <Input
                name="contact_name"
                autoComplete="off"
                defaultValue={item?.contact_name}
                required
                minLength={2}
                maxLength={100}
              />
            </label>
            <label>
              Telefone com DDD
              <Input
                type="tel"
                autoComplete="off"
                name="phone"
                required
                maxLength={22}
                defaultValue={item?.phone}
              />
            </label>
            <label>
              Etapa de ensino
              <select className={select} name="segment" required defaultValue={item?.segment ?? ""}>
                <option value="" disabled>
                  Selecione a etapa
                </option>
                {segments}
              </select>
            </label>
            <label>
              Situação
              <select
                className={select}
                value={status}
                onChange={(e) => setStatus(e.target.value as Lead["status"])}
              >
                {options}
              </select>
            </label>
            {!closed(status) && (
              <label>
                Próximo retorno
                <Input name="follow_up" type="date" defaultValue={item?.follow_up ?? ""} />
              </label>
            )}
            <label>
              Anotações do atendimento
              <Textarea name="notes" rows={3} maxLength={500} defaultValue={item?.notes} />
            </label>
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button variant="hero" type="submit">
                Salvar atendimento
              </Button>
              <Button type="button" variant="outline" onClick={close}>
                Cancelar
              </Button>
              {item && (
                <Button type="button" variant="ghost" className="text-destructive" onClick={remove}>
                  Excluir
                </Button>
              )}
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
