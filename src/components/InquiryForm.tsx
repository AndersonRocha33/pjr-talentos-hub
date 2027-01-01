import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SEGMENTS } from "@/lib/site-data";
import { whatsappLink } from "@/lib/whatsapp";
import { Input } from "@/components/ui/input";
import { enrollmentRequest } from "@/lib/enrollment";
import { requestContact } from "@/lib/enrollment-action";

export function InquiryForm({ enrollment = false }: { enrollment?: boolean }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState(false);
  const [callback, setCallback] = useState(enrollment);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [sent, setSent] = useState(false);
  const heading = enrollment ? "Consultar vagas" : "Escreva para a secretaria";
  async function submitContact(form: HTMLFormElement, question: string) {
    if (busy) return;
    const fields = new FormData(form);
    const input = enrollmentRequest.safeParse({
      name: fields.get("responsible"),
      phone: fields.get("phone"),
      segment: SEGMENTS.find((item) => item.title === fields.get("stage"))?.slug,
      question,
      consent: fields.has("consent"),
      website: fields.get("website"),
    });
    if (!input.success) {
      setNotice("Confira o nome do responsável e o telefone com DDD, com 10 ou 11 dígitos.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const result = await requestContact({ data: input.data });
      if (result === "received") {
        form.reset();
        setSent(true);
      } else if (result === "limited")
        setNotice("Muitas tentativas. Aguarde um minuto ou fale pelo WhatsApp.");
      else setNotice("Não foi possível confirmar o pedido. Tente novamente ou fale pelo WhatsApp.");
    } catch {
      setNotice("Não foi possível confirmar o pedido. Confira sua conexão e tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return (
      <section id="consulta" role="status" className="space-y-4 rounded-2xl border bg-card p-6">
        <h2 className="font-display text-2xl text-primary">Solicitação recebida</h2>
        <p>
          A secretaria pode entrar em contato pelo telefone informado. Se já houver um atendimento
          em andamento para essa etapa, ele será mantido.
        </p>
        <p className="text-sm text-muted-foreground">
          A consulta não reserva vaga nem efetiva a matrícula.
        </p>
        <Button variant="outline" onClick={() => setSent(false)}>
          Fazer outra consulta
        </Button>
      </section>
    );
  return (
    <form
      id="consulta"
      method="post"
      aria-labelledby="consulta-titulo"
      className="scroll-mt-28 space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-7"
      onChange={() => {
        setPreview("");
        setError(false);
        setNotice("");
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const text = form.querySelector("textarea")!;
        const question = text.value.trim();
        if (callback) {
          void submitContact(form, question);
          return;
        }
        if (!enrollment && !question) {
          setError(true);
          text.focus();
          return;
        }
        const intro = enrollment
          ? "Olá! Gostaria de consultar vagas no Colégio PJR para " +
            form.querySelector("select")!.value +
            "."
          : "Olá! Gostaria de falar com a secretaria do Colégio PJR.";
        setPreview([intro, question].filter(Boolean).join("\n\n"));
      }}
    >
      <h2 id="consulta-titulo" className="font-display text-2xl text-primary">
        {heading}
      </h2>
      {enrollment && (
        <div className="space-y-2">
          <fieldset className="mb-4 flex flex-wrap gap-3 text-sm" disabled={busy}>
            <legend className="mb-2 font-medium">Como prefere falar com a secretaria?</legend>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="channel"
                checked={callback}
                onChange={() => setCallback(true)}
              />
              Solicitar retorno
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="channel"
                checked={!callback}
                onChange={() => setCallback(false)}
              />
              Conversar pelo WhatsApp
            </label>
          </fieldset>
          <Label htmlFor="segmento">Etapa de ensino</Label>
          <select
            id="segmento"
            name="stage"
            disabled={busy}
            required
            defaultValue=""
            className="block w-full rounded-md border border-input bg-card p-2 text-sm"
          >
            <option value="" disabled>
              Selecione a etapa
            </option>
            {SEGMENTS.map(({ title }) => (
              <option key={title}>{title}</option>
            ))}
          </select>
          <p className="text-sm text-muted-foreground">
            A consulta não reserva vaga nem efetiva a matrícula.
          </p>
        </div>
      )}
      {callback && (
        <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium">
            Nome do responsável
            <Input name="responsible" required autoComplete="name" minLength={2} maxLength={100} />
          </label>
          <label className="space-y-2 text-sm font-medium">
            Telefone com DDD
            <Input name="phone" type="tel" required autoComplete="tel" maxLength={22} />
          </label>
          <input hidden name="website" autoComplete="off" tabIndex={-1} defaultValue="" />
        </fieldset>
      )}
      <div className="space-y-2">
        <Label htmlFor="mensagem">{enrollment ? "Sua dúvida (opcional)" : "Mensagem"}</Label>
        <Textarea
          id="mensagem"
          disabled={busy}
          rows={4}
          maxLength={400}
          required={!enrollment}
          aria-invalid={error}
          aria-describedby="orientacao"
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            Escreva sua mensagem antes de continuar.
          </p>
        )}
        <p id="orientacao" className="text-sm text-muted-foreground">
          Até 400 caracteres. Evite nomes de alunos, documentos e outros dados pessoais.
        </p>
      </div>
      {callback && (
        <>
          <label className="flex items-start gap-2 text-sm">
            <input className="mt-1" type="checkbox" name="consent" required disabled={busy} />
            Autorizo o Colégio PJR a guardar esses dados e entrar em contato comigo sobre a
            matrícula.
          </label>
          {notice && (
            <p role="alert" className="text-sm text-destructive">
              {notice}
            </p>
          )}
          <Button variant="hero" disabled={busy} type="submit">
            {busy ? "Enviando…" : "Enviar solicitação"}
          </Button>
        </>
      )}
      {!callback && !preview && (
        <Button variant="hero" type="submit">
          Revisar mensagem
        </Button>
      )}
      <div aria-live="polite">
        {!callback && preview && (
          <div className="space-y-3">
            <p className="whitespace-pre-wrap break-words rounded-xl bg-secondary p-4 text-sm [overflow-wrap:anywhere]">
              {preview}
            </p>
            <p className="text-sm text-muted-foreground">
              Ao abrir o WhatsApp, o texto será compartilhado com o aplicativo. Confirme o envio na
              conversa com a secretaria.
            </p>
            <Button variant="whatsapp" asChild>
              <a href={whatsappLink(preview)} target="_blank" rel="noopener noreferrer">
                <MessageCircle />
                Abrir WhatsApp
              </a>
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}
