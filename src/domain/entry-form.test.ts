import { describe, expect, test } from "vitest";
import { blankWay } from "@/domain/entry-ways";
import {
  blankQuestion,
  emptyAnswer,
  missingIn,
  moveItem,
  readAnswers,
  readContact,
  readWay,
} from "@/domain/entry-form";
import type { EntryWay, Question } from "@/domain/types";
import { exampleEntrySetup } from "@/example/entry-setup";

const base: EntryWay = { ...blankWay(), id: "teste", name: "Teste" };
const readConfig = (way: EntryWay) => readWay(way, []);
const q = (patch: Partial<Question>): Question => ({
  ...blankQuestion(),
  id: "q",
  label: "Pergunta",
  ...patch,
});
const withOne = (question: Question) => ({
  ...base,
  steps: [{ id: "e", title: "Etapa", questions: [question] }],
});

describe("respostas", () => {
  const read = (question: Question, a: object) =>
    readAnswers(withOne(question), { q: { ...emptyAnswer, ...a } })[0]?.text;
  const missing = (question: Question, a: object) =>
    missingIn(withOne(question).steps[0]!, { q: { ...emptyAnswer, ...a } }).length;

  test("cada tipo vira um texto que se entende sozinho", () => {
    expect(read(q({ kind: "date" }), { text: "2020-03-09" })).toBe("09/03/2020");
    expect(read(q({ kind: "many", options: ["A", "B", "C"] }), { many: ["C", "A"] })).toBe("A, C");
    const yes = q({ kind: "yesno", detail: "Conte" });
    expect(read(yes, { text: "Sim", detail: "Alergia" })).toBe("Sim. Alergia");
    expect(read(yes, { text: "Não", detail: "Alergia" })).toBe("Não");
    expect(read(q({}), { text: "  " })).toBeUndefined();
  });
  test("obrigatória precisa de resposta, e o “Sim” precisa do detalhe", () => {
    expect(missing(q({ required: true }), {})).toBe(1);
    expect(missing(q({}), {})).toBe(0);
    const yes = q({ kind: "yesno", required: true, detail: "Conte" });
    expect(missing(yes, { text: "Sim" })).toBe(1);
    expect(missing(yes, { text: "Não" })).toBe(0);
    expect(missing(q({ kind: "number" }), { text: "doze" })).toBe(1);
  });
  test("nome e telefone são sempre pedidos", () => {
    const now = new Date("2026-10-05T14:00:00-03:00");
    expect(readContact({ name: " ", phone: "11987654321" }, now)).toHaveProperty("error");
    expect(readContact({ name: "Ana", phone: "123" }, now)).toHaveProperty("error");
    expect(readContact({ name: " Ana  Lima ", phone: "11987654321" }, now)).toEqual({
      name: "Ana Lima",
      phone: "(11) 98765-4321",
    });
  });
});

describe("montar o formulário", () => {
  test("os formulários prontos são válidos", () => {
    for (const way of [...exampleEntrySetup.ways, base])
      expect(readConfig(way)).toHaveProperty("way");
  });
  test("o nome é obrigatório e não repete o de outra forma de entrar", () => {
    expect(readConfig({ ...base, name: " " })).toMatchObject({ where: "rules" });
    const taken = { ...base, name: "ja sou da CASA" };
    expect(readWay(taken, exampleEntrySetup.ways)).toMatchObject({ where: "rules" });
  });
  test("o nome da conversa só importa quando ela existe", () => {
    const talkTerm = { one: "", many: "", feminine: false };
    expect(readConfig({ ...base, talk: true, talkTerm })).toMatchObject({ where: "rules" });
    expect(readConfig({ ...base, talkTerm })).toMatchObject({ way: { talkTerm: "conversa" } });
  });
  test("explica o que falta e onde", () => {
    expect(readConfig({ ...base, declaration: " " })).toMatchObject({ where: "texts" });
    expect(readConfig(withOne(q({ label: "" })))).toMatchObject({ where: "questions" });
    expect(readConfig(withOne(q({ kind: "one", options: ["A", " A "] })))).toMatchObject({
      where: "questions",
    });
  });
  test("etapa vazia não é guardada", () => {
    const result = readConfig({ ...base, steps: [{ id: "x", title: "", questions: [] }] });
    expect(result).toMatchObject({ way: { steps: [] } });
  });
  test("mudar a ordem respeita as pontas", () => {
    expect(moveItem(["a", "b"], 0, 1)).toEqual(["b", "a"]);
    expect(moveItem(["a", "b"], 0, -1)).toEqual(["a", "b"]);
  });
});
