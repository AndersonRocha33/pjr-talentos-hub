import { expect, test } from "vitest";
import { annualCalendar } from "../src/lib/calendar";
import { MAIN_EVENTS } from "../src/lib/site-data";

test("calendário anual em ordem crescente", () => {
  const fixed = annualCalendar([]);
  expect(fixed.map((e) => e.order)).toEqual([
    1, 2, 3, 3, 5, 5, 6, 7, 8, 8, 9, 10, 10, 10, 11, 12, 12, 12, 12, 13,
  ]);
  expect(fixed.map((e) => e.title)).toEqual(MAIN_EVENTS.map((e) => e.title));
  expect(fixed[0]).toMatchObject({ month: "Janeiro", title: "Planejamento dos Professores" });
  expect(fixed[7]).toMatchObject({ month: "Julho", title: "Férias" });
  expect(fixed.at(-1)).toMatchObject({ month: "Mês a definir", title: "Feira do Conhecimento" });
});

test("eventos cadastrados entram no mês correto, sem data no fim", () => {
  const calendar = annualCalendar(
    [null, "2030-04-20", "2031-04-12"].map((event_date, i) => ({
      event_date,
      id: String(i),
      title: "Teste",
      description: null,
      image: null,
    })),
  );
  expect(calendar.slice(4, 6).map((e) => e.month)).toEqual(["12/04/2031", "20/04/2030"]);
  expect(calendar.at(-1)?.id).toBe("0");
});

test("edição substitui um único cartão e não exibe o ano de referência", () => {
  const edited = {
    id: MAIN_EVENTS[19].id,
    title: "Feira de Ciências",
    image: null,
    description: "Projetos",
    event_date: "2000-04-01",
  };
  const calendar = annualCalendar([edited]);
  expect(calendar).toHaveLength(20);
  expect(calendar[4]).toMatchObject({ title: "Feira de Ciências", month: "Abril" });
  expect(annualCalendar([{ ...edited, event_date: null }]).at(-1)?.month).toBe("Mês a definir");
});
