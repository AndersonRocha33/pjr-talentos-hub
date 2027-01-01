import { expect, test } from "vitest";
import { enrollmentRequest } from "../src/lib/enrollment";
const request = {
  name: " Responsável fictício ",
  phone: "+55 (11) 00000-0001",
  segment: "infantil",
  question: " Horários? ",
  consent: true,
  website: "",
};
test("normaliza contato e pergunta", () => {
  expect(enrollmentRequest.parse(request)).toMatchObject({
    name: "Responsável fictício",
    phone: "11000000001",
    question: "Horários?",
  });
});
test("recusa pedidos inválidos ou com campos administrativos", () => {
  for (const extra of [
    { phone: "123" },
    { phone: "11abcd000000001" },
    { name: "   " },
    { name: "Teste\nTeste" },
    { consent: false },
    { website: "spam" },
    { question: "a".repeat(401) },
    { status: "matriculado" },
    { segment: "outro" },
  ]) {
    expect(enrollmentRequest.safeParse({ ...request, ...extra }).success).toBe(false);
  }
});
