import { capitalize } from "@/domain/text";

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

/** How a community calls whoever is arriving. */
export const newcomerTerms: Record<string, Omit<Term, "feminine">> = {
  "recem-chegado": { one: "recém-chegado", many: "recém-chegados" },
  novato: { one: "novato", many: "novatos" },
  visitante: { one: "visitante", many: "visitantes" },
  candidato: { one: "candidato", many: "candidatos" },
  interessado: { one: "interessado", many: "interessados" },
  "novo-morador": { one: "novo morador", many: "novos moradores" },
};

/** The step before the first event. */
export const talkTerms: Record<string, Term> = {
  conversa: { one: "conversa", many: "conversas", feminine: true },
  entrevista: { one: "entrevista", many: "entrevistas", feminine: true },
  visita: { one: "visita", many: "visitas", feminine: true },
  reuniao: terms["reuniao"]!,
  aula: { one: "aula experimental", many: "aulas experimentais", feminine: true },
  teste: { one: "teste", many: "testes", feminine: false },
};

export const newcomerWords = (key: string) => newcomerTerms[key] ?? newcomerTerms["recem-chegado"]!;

export const wordsFor = (key: string) => agree(terms[key] ?? terms["encontro"]!);
export const talkWords = (key: string) => agree(talkTerms[key] ?? talkTerms["conversa"]!);

function agree(t: Term) {
  const o = t.feminine ? "a" : "o";
  return {
    one: t.one,
    many: t.many,
    One: capitalize(t.one),
    Many: capitalize(t.many),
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
