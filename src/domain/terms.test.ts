import { describe, expect, test } from "vitest";
import {
  blankTerm,
  newcomerTerms,
  newcomerWords,
  pluralOf,
  readTerm,
  talkTerms,
  terms,
  withOne,
  wordsFor,
} from "@/domain/terms";

const all = [terms, newcomerTerms, talkTerms].flatMap((ready) => Object.values(ready));

describe("palavras da comunidade", () => {
  test("o plural sugerido acerta todas as opções prontas", () => {
    for (const t of all) expect(pluralOf(t.one)).toBe(t.many);
  });
  test.each([
    ["irmão", "irmãos"],
    ["roda de conversa", "rodas de conversa"],
    ["casal", "casais"],
    ["papel", "papéis"],
    ["jovem", "jovens"],
    ["amigo(a)", "amigos(as)"],
    ["ônibus", "ônibus"],
    ["amor", "amores"],
  ])("plural de %s: %s", (one, many) => {
    expect(pluralOf(one)).toBe(many);
  });
  test("o gênero sugerido acerta as opções prontas e pode ser corrigido", () => {
    for (const t of [...Object.values(terms), ...Object.values(talkTerms)])
      expect(withOne(blankTerm, t.one)).toEqual(t);
    const fixed = { ...withOne(blankTerm, "tema"), feminine: false };
    expect(withOne(fixed, "tema livre").feminine).toBe(false);
  });
  test("o plural acompanha o que se escreve, até alguém corrigir", () => {
    const typed = withOne(withOne(blankTerm, "gir"), "gira");
    expect(typed).toEqual({ one: "gira", many: "giras", feminine: true });
    expect(withOne({ ...typed, many: "girões" }, "gira aberta").many).toBe("girões");
  });
  test("palavra própria combina com a frase, sem maiúscula no meio", () => {
    const w = wordsFor({ one: " Roda  de conversa", many: "", feminine: true });
    expect([w.one, w.Many, `Próxim${w.o}s`]).toEqual([
      "roda de conversa",
      "Rodas de conversa",
      "Próximas",
    ]);
    expect(newcomerWords({ one: "GT novo", many: "", feminine: false }).one).toBe("GT novo");
    // Nothing written yet: the app keeps making sense.
    expect(wordsFor(blankTerm).one).toBe("encontro");
  });
  test("ao salvar, o que já existe na lista vira a opção pronta", () => {
    expect(readTerm({ one: "Reunião", many: "reuniões", feminine: false }, terms)).toBe("reuniao");
    expect(readTerm({ one: "gira", many: "", feminine: true }, terms)).toEqual({
      one: "gira",
      many: "giras",
      feminine: true,
    });
    expect(readTerm(blankTerm, terms)).toBeNull();
  });
});
