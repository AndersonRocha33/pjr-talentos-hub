import { MAIN_EVENTS } from "./site-data";

const months = [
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

export function annualCalendar(
  events: {
    id: string;
    title: string;
    event_date: string | null;
    image: string | null;
    description: string | null;
  }[],
) {
  const fixed = MAIN_EVENTS.map((e) => ({
    ...e,
    id: "fixed-" + e.title,
    image: null,
    order: months.indexOf(e.month) + 1,
  }));
  const scheduled = [...events]
    .sort(compareDates)
    .map((e) => ({
      ...e,
      month: e.event_date?.split("-").reverse().join("/") ?? "Mês a definir",
      order: e.event_date ? Number(e.event_date.slice(5, 7)) : 13,
    }));
  return [...fixed, ...scheduled].sort((a, b) => a.order - b.order);
}
