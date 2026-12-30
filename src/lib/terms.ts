/** How a community calls its events. Gender drives the agreement of the surrounding words. */
export interface Term {
  one: string;
  many: string;
  feminine: boolean;
}

export const terms: Record<string, Term> = {
  encontro: { one: "encontro", many: "encontros", feminine: false },
  evento: { one: "evento", many: "eventos", feminine: false },
  atividade: { one: "atividade", many: "atividades", feminine: true },
  reuniao: { one: "reunião", many: "reuniões", feminine: true },
  sessao: { one: "sessão", many: "sessões", feminine: true },
  culto: { one: "culto", many: "cultos", feminine: false },
  treino: { one: "treino", many: "treinos", feminine: false },
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function wordsFor(key: string) {
  const t = terms[key] ?? terms["encontro"]!;
  const o = t.feminine ? "a" : "o";
  return {
    one: t.one,
    many: t.many,
    One: cap(t.one),
    Many: cap(t.many),
    O: t.feminine ? "A" : "O",
    /** Ending for adjectives: `cancelad${o}`. */
    o,
    do: t.feminine ? "da" : "do",
    um: t.feminine ? "uma" : "um",
    nenhum: t.feminine ? "Nenhuma" : "Nenhum",
    este: t.feminine ? "esta" : "este",
    deste: t.feminine ? "desta" : "deste",
    novo: t.feminine ? "nova" : "novo",
    novos: t.feminine ? "novas" : "novos",
  };
}

export type Words = ReturnType<typeof wordsFor>;
