import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { whatsappLink } from "@/lib/whatsapp";

export function FloatingWhatsApp() {
  const home = useRouterState({ select: (state) => state.location.pathname === "/" });
  const [pastHighlights, setPastHighlights] = useState(false);
  useEffect(() => {
    const highlights = document.getElementById("destaques-pjr");
    if (!home || !highlights) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPastHighlights(entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(highlights);
    return () => observer.disconnect();
  }, [home]);
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar no WhatsApp"
      className={`fixed bottom-5 right-5 z-50 ${home && !pastHighlights ? "hidden md:grid" : "grid"} h-14 w-14 place-items-center rounded-full bg-[var(--whatsapp)] text-white shadow-2xl hover:scale-105 transition-transform`}
    >
      <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--whatsapp)] opacity-60 motion-safe:animate-ping" />
      <MessageCircle className="relative h-6 w-6" />
    </a>
  );
}
