import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, MessageCircle, MapPin, GraduationCap } from "lucide-react";
import { LOCATION_MESSAGE, whatsappLink } from "@/lib/whatsapp";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 md:px-6 py-14 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-[var(--highlight)]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-xl">Colégio PJR</div>
              <div className="text-xs uppercase tracking-[0.2em] text-[var(--highlight)]/90">
                Padre João da Rocha
              </div>
            </div>
          </div>
          <p className="text-sm text-primary-foreground/70 max-w-md leading-relaxed">
            “Educar é conduzir com amor.” Da Educação Infantil ao Ensino Médio, o PJR une
            conhecimento, valores cristãos e formação humana.
          </p>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4 text-[var(--highlight)]">Navegação</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/80">
            <li>
              <Link to="/sobre" className="hover:text-[var(--highlight)]">
                Sobre a escola
              </Link>
            </li>
            <li>
              <Link to="/segmentos" className="hover:text-[var(--highlight)]">
                Segmentos
              </Link>
            </li>
            <li>
              <Link to="/eventos" className="hover:text-[var(--highlight)]">
                Eventos
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-[var(--highlight)]">
                Dia a dia
              </Link>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--highlight)]"
              >
                Matrículas
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4 text-[var(--highlight)]">Contato</h4>
          <ul className="space-y-3 text-sm text-primary-foreground/80">
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[var(--highlight)]" />
              <a
                href={whatsappLink(LOCATION_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--highlight)]"
              >
                Pedir localização pelo WhatsApp
              </a>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-[var(--highlight)]"
              >
                <MessageCircle className="h-4 w-4 text-[var(--highlight)]" />
                (85) 98956-6008
              </a>
            </li>
            <li className="flex gap-3 pt-2">
              <a
                href="https://www.instagram.com/colegio_pjr"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-md bg-white/10 hover:bg-[var(--highlight)] hover:text-primary transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://www.facebook.com/LapidamosTalentos/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-md bg-white/10 hover:bg-[var(--highlight)] hover:text-primary transition-colors"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 md:px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-primary-foreground/60">
          <p>
            © {new Date().getFullYear()} Colégio Padre João da Rocha. Todos os direitos reservados.
          </p>
          <Link to="/contato" hash="privacidade" className="hover:text-[var(--highlight)]">
            Privacidade
          </Link>
          <Link to="/admin" className="hover:text-[var(--highlight)]">
            Área administrativa
          </Link>
        </div>
      </div>
    </footer>
  );
}
