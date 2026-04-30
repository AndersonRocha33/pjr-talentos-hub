import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";

export function FloatingWhatsApp() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[var(--whatsapp)] text-white shadow-2xl hover:scale-105 transition-transform"
    >
      <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--whatsapp)] opacity-60 animate-ping" />
      <MessageCircle className="relative h-6 w-6" />
    </a>
  );
}
