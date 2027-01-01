import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SEGMENTS } from "@/lib/site-data";
import { whatsappLink } from "@/lib/whatsapp";

export function InquiryForm({ enrollment = false }: { enrollment?: boolean }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState(false);
  const heading = enrollment ? "Consultar vagas" : "Escreva para a secretaria";
  return (
    <form
      id="consulta"
      aria-labelledby="consulta-titulo"
      className="scroll-mt-28 space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-7"
      onChange={() => {
        setPreview("");
        setError(false);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const text = form.querySelector("textarea")!;
        const question = text.value.trim();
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
          <Label htmlFor="segmento">Etapa de ensino</Label>
          <select
            id="segmento"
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
      <div className="space-y-2">
        <Label htmlFor="mensagem">{enrollment ? "Sua dúvida (opcional)" : "Mensagem"}</Label>
        <Textarea
          id="mensagem"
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
      {!preview && (
        <Button variant="hero" type="submit">
          Revisar mensagem
        </Button>
      )}
      <div aria-live="polite">
        {preview && (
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
