import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { signedDocument, uploadPrivatePdf } from "@/lib/media";
import { toast } from "sonner";

const size = 10;
export function PrivateDocuments() {
  const [offset, setOffset] = useState(0);
  const [version, refresh] = useState(0);
  const [files, setFiles] = useState<string[]>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    setFailed(false);
    setFiles(undefined);
    supabase.storage
      .from("documents")
      .list("", {
        limit: size + 1,
        offset,
        sortBy: { column: "created_at", order: "desc" },
      })
      .then(({ data, error }) => {
        if (!active) return;
        setFailed(!!error);
        setFiles(
          data?.filter((file) => file.id && /\.pdf$/i.test(file.name)).map((file) => file.name) ??
            [],
        );
      });
    return () => {
      active = false;
    };
  }, [offset, version]);
  async function download(name: string) {
    setBusy(true);
    try {
      const link = document.createElement("a");
      link.href = await signedDocument(name);
      link.referrerPolicy = "no-referrer";
      link.click();
    } catch {
      toast.error("Não foi possível baixar o documento. Confira sua sessão.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      aria-label="Documentos privados"
      className="max-w-2xl mt-8 rounded-2xl bg-card border border-border p-6"
    >
      <h2 className="font-display text-2xl text-primary">Documentos privados</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Somente administradores. Selecione um PDF de fonte confiável de até 5 MB. Evite dados
        pessoais no nome do arquivo.
      </p>
      <form
        className="my-4 flex flex-wrap gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const file = new FormData(form).get("pdf");
          if (!(file instanceof File) || busy) return;
          setNotice("");
          setBusy(true);
          try {
            await uploadPrivatePdf(file);
            form.reset();
            setOffset(0);
            refresh((v) => v + 1);
            setNotice("Documento enviado");
          } catch {
            setNotice("Falha no envio. Confira o PDF, o tamanho e sua sessão.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Input
          aria-label="Arquivo PDF"
          name="pdf"
          type="file"
          required
          accept=".pdf,application/pdf"
          className="min-w-0 flex-1 basis-52"
          disabled={busy}
        />
        <Button disabled={busy}>Enviar PDF</Button>
      </form>
      {notice && (
        <p role="status" className="mb-3 text-sm">
          {notice}
        </p>
      )}
      {failed ? (
        <Button variant="outline" onClick={() => refresh((v) => v + 1)}>
          Tentar carregar novamente
        </Button>
      ) : !files ? (
        <p>Carregando documentos…</p>
      ) : !files.length ? (
        <p>Nenhum documento disponível.</p>
      ) : (
        <ul className="divide-y">
          {files.slice(0, size).map((name) => (
            <li key={name} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="text-sm break-all">
                {name.replace(/-[a-f0-9-]{36}\.pdf$/i, ".pdf")}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() => download(name)}
              >
                Baixar PDF
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        {offset > 0 && (
          <Button variant="ghost" onClick={() => setOffset(offset - size)}>
            Anterior
          </Button>
        )}
        {files && files.length > size && (
          <Button variant="ghost" onClick={() => setOffset(offset + size)}>
            Próxima
          </Button>
        )}
      </div>
    </section>
  );
}
