import { capitalize, plain } from "@/domain/text";
import type { Term, TermChoice } from "@/domain/types";

export type ReadyTerms = Record<string, Term>;

/** How a community calls its events. */
export const terms: ReadyTerms = {
  encontro: { one: "encontro", many: "encontros", feminine: false },
  evento: { one: "evento", many: "eventos", feminine: false },
  atividade: { one: "atividade", many: "atividades", feminine: true },
  reuniao: { one: "reunião", many: "reuniões", feminine: true },
  sessao: { one: "sessão", many: "sessões", feminine: true },
  culto: { one: "culto", many: "cultos", feminine: false },
  treino: { one: "treino", many: "treinos", feminine: false },
};

/** How a community calls whoever is arriving. */
export const newcomerTerms: ReadyTerms = {
  "recem-chegado": { one: "recém-chegado", many: "recém-chegados", feminine: false },
  novato: { one: "novato", many: "novatos", feminine: false },
  visitante: { one: "visitante", many: "visitantes", feminine: false },
  candidato: { one: "candidato", many: "candidatos", feminine: false },
  interessado: { one: "interessado", many: "interessados", feminine: false },
  "novo-morador": { one: "novo morador", many: "novos moradores", feminine: false },
};

/** The step before the first event. */
export const talkTerms: ReadyTerms = {
  conversa: { one: "conversa", many: "conversas", feminine: true },
  entrevista: { one: "entrevista", many: "entrevistas", feminine: true },
  visita: { one: "visita", many: "visitas", feminine: true },
  reuniao: terms["reuniao"]!,
  aula: { one: "aula experimental", many: "aulas experimentais", feminine: true },
  teste: { one: "teste", many: "testes", feminine: false },
};

/** The chosen words; while the own ones are not written yet, the first ready ones. */
function termOf(choice: TermChoice, ready: ReadyTerms): Term {
  const first = Object.values(ready)[0]!;
  if (typeof choice === "string") return ready[choice] ?? first;
  const one = tidy(choice.one);
  return one ? { ...choice, one, many: tidy(choice.many) || pluralOf(one) } : first;
}

export const newcomerWords = (choice: TermChoice) => termOf(choice, newcomerTerms);
export const wordsFor = (choice: TermChoice) => agree(termOf(choice, terms));
export const talkWords = (choice: TermChoice) => agree(termOf(choice, talkTerms));

/** To save: own words that are the same as a ready one become it. Null when nothing was written. */
export function readTerm(choice: TermChoice, ready: ReadyTerms): TermChoice | null {
  if (typeof choice === "string") return choice;
  if (!choice.one.trim()) return null;
  const term = termOf(choice, ready);
  const same = Object.entries(ready).find(
    ([, t]) => plain(t.one) === plain(term.one) && plain(t.many) === plain(term.many),
  );
  return same ? same[0] : term;
}

/** Words go in the middle of sentences, so no first capital, unless it is an acronym. */
function tidy(text: string) {
  const clean = text.trim().replace(/\s+/g, " ");
  return /^\p{Lu}(?!\p{Lu})/u.test(clean)
    ? clean.charAt(0).toLocaleLowerCase("pt-BR") + clean.slice(1)
    : clean;
}

const links = new Set(["de", "da", "do", "das", "dos", "para", "com", "em", "e", "a", "ao"]);

/** Best guess of the plural in Portuguese, which the community can correct. */
export function pluralOf(one: string): string {
  const words = one.trim().split(/\s+/);
  // "roda de conversa": only what comes before the link changes.
  const end = words.findIndex((w, i) => i > 0 && links.has(w.toLowerCase()));
  return words.map((w, i) => (end < 0 || i < end ? pluralOfWord(w) : w)).join(" ");
}

function pluralOfWord(word: string): string {
  if (!word) return "";
  if (word.endsWith("(a)")) return `${pluralOfWord(word.slice(0, -3))}(as)`;
  if (/(irm|crist|cidad)ão$/i.test(word)) return `${word}s`;
  if (/ão$/i.test(word)) return word.replace(/ão$/i, "ões");
  if (/m$/i.test(word)) return word.replace(/m$/i, "ns");
  if (/il$/i.test(word)) return word.replace(/l$/i, "s");
  if (/[eo]l$/i.test(word)) {
    // "papel, papéis", but "móvel, móveis": the accent it has stays alone.
    const accented = /[áéíóúâêô]/i.test(word);
    return word.replace(/([eo])l$/i, (_, v: string) =>
      accented ? `${v}is` : v.toLowerCase() === "e" ? "éis" : "óis",
    );
  }
  if (/[au]l$/i.test(word)) return word.replace(/l$/i, "is");
  if (/ês$/i.test(word)) return word.replace(/ês$/i, "eses");
  if (/[rz]$/i.test(word)) return `${word}es`;
  if (/[sx]$/i.test(word)) return word;
  return `${word}s`;
}

/** Best guess of the gender, by the first word ("aula experimental"). */
export const soundsFeminine = (one: string) =>
  /(a|cao|sao|niao|dade|gem)$/.test(plain(one).split(" ")[0] ?? "");

/** Own words with the singular changed: what was only a guess follows it, a correction stays. */
export const withOne = (term: Term, one: string): Term => ({
  one,
  many: term.many === pluralOf(term.one) ? pluralOf(one) : term.many,
  feminine: term.feminine === soundsFeminine(term.one) ? soundsFeminine(one) : term.feminine,
});

export const blankTerm: Term = { one: "", many: "", feminine: false };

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
