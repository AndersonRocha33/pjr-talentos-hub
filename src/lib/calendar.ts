import { MAIN_EVENTS } from "./site-data";

export const months = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
  "Mês a definir",
];

export function compareDates(a: { event_date: string | null }, b: { event_date: string | null }) {
  const key = (date: string | null) => (date ? date.slice(5) + "-" + date.slice(0, 4) : "13");
  return key(a.event_date).localeCompare(key(b.event_date));
}

// IDs permanentes da programação anual. O título e a posição podem mudar.
export const fixedIds = MAIN_EVENTS.map((e) => e.id);
export const isFixed = (id: string) => fixedIds.some((key) => key === id);
export const excludedFixedIds = "(" + fixedIds.join(",") + ")";

// O campo DATE representa só o mês nos registros fixos. Nunca exibir o dia/ano de referência.
export function monthDate(month: string) {
  const n = months.indexOf(month) + 1;
  return n >= 1 && n <= 12 ? "2000-" + String(n).padStart(2, "0") + "-01" : null;
}

export type Override = {
  id: string;
  title: string;
  description: string | null;
  event_date: string | null;
  updated_at?: string;
};
export function fixedCalendar(rows: Override[]) {
  return MAIN_EVENTS.map((original) => {
    const saved = rows.find((r) => r.id === original.id);
    const month = saved
      ? months[saved.event_date ? Number(saved.event_date.slice(5, 7)) - 1 : 12]
      : original.month;
    return {
      id: original.id,
      title: saved?.title ?? original.title,
      description: saved?.description ?? original.description,
      month,
      order: months.indexOf(month) + 1,
      image: null,
      updated_at: saved?.updated_at,
    };
  }).sort((a, b) => a.order - b.order);
}
export type FixedEvent = ReturnType<typeof fixedCalendar>[number];

export function annualCalendar(
  events: {
    id: string;
    title: string;
    event_date: string | null;
    image: string | null;
    description: string | null;
  }[],
) {
  const fixed = fixedCalendar(events);
  const scheduled = events
    .filter((e) => !isFixed(e.id))
    .sort(compareDates)
    .map((e) => ({
      ...e,
      month: e.event_date?.split("-").reverse().join("/") ?? "Mês a definir",
      order: e.event_date ? Number(e.event_date.slice(5, 7)) : 13,
    }));
  return [...fixed, ...scheduled].sort((a, b) => a.order - b.order);
}
