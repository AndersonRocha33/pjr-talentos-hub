import logo from "@/assets/colegio-pjr.jpg";
import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Início" },
  { to: "/sobre", label: "Sobre" },
  { to: "/segmentos", label: "Segmentos" },
  { to: "/eventos", label: "Eventos" },
  { to: "/blog", label: "Dia a Dia" },
  { to: "/galeria", label: "Galeria" },
  { to: "whatsapp", label: "Matrículas" },
  { to: "/contato", label: "Contato" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-white">
      <div className="container mx-auto flex h-[72px] items-center justify-between px-4 md:px-6">
        <Link to="/" className="shrink-0" aria-label="Colégio PJR — Início">
          <img
            src={logo}
            width="150"
            height="150"
            className="h-14 w-36 object-cover"
            alt="Colégio PJR"
          />
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) => {
            if (l.to === "whatsapp")
              return (
                <a
                  key={l.to}
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 xl:px-3 py-2 text-sm font-medium rounded-md transition-colors text-foreground/70 hover:text-primary hover:bg-secondary/60"
                >
                  {l.label}
                </a>
              );
            const active = path === l.to;
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "px-2 xl:px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  active
                    ? "text-primary bg-secondary"
                    : "text-foreground/70 hover:text-primary hover:bg-secondary/60",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <a href={whatsappLink()} target="_blank" rel="noreferrer">
            <Button variant="hero" size="default">
              Matricule-se
            </Button>
          </a>
        </div>

        <button
          className="lg:hidden p-2 -mr-2 text-foreground"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background">
          <div className="container mx-auto px-4 py-3 flex flex-col gap-1">
            {links.map((l) =>
              l.to === "whatsapp" ? (
                <a
                  key={l.to}
                  href={whatsappLink()}
                  onClick={() => setOpen(false)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2.5 rounded-md text-sm font-medium text-foreground/80 hover:bg-secondary/60"
                >
                  {l.label}
                </a>
              ) : (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "px-3 py-2.5 rounded-md text-sm font-medium",
                    path === l.to
                      ? "bg-secondary text-primary"
                      : "text-foreground/80 hover:bg-secondary/60",
                  )}
                >
                  {l.label}
                </Link>
              ),
            )}
            <a href={whatsappLink()} target="_blank" rel="noreferrer" className="mt-2">
              <Button variant="hero" className="w-full">
                Matricule-se
              </Button>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
