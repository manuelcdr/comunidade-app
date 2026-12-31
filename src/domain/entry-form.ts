/** Forms of the ways in: what a community may ask, and how the answers are read. */
import { dayOf } from "@/domain/dates";
import { newId } from "@/domain/ids";
import { formatPhone, isValidPhone } from "@/domain/people";
import type {
  Answer,
  EntryConfig,
  EntryRequest,
  FormStep,
  Question,
  SymbolValue,
} from "@/domain/types";

/** What is being typed. `text` is also the "Sim"/"Não" and the chosen option. */
export interface AnswerDraft {
  text: string;
  detail: string;
  many: string[];
}

export type AnswerDrafts = Record<string, AnswerDraft>;

export const emptyAnswer: AnswerDraft = { text: "", detail: "", many: [] };

export const blankQuestion = (): Question => ({
  id: newId("pergunta"),
  kind: "short",
  label: "",
  help: "",
  required: false,
  reserved: false,
  options: [],
  detail: "",
});

const icon = (name: string): SymbolValue => ({ kind: "icon", name });

/** Steps every form has, and the ready ones of `entry-defaults.ts`. */
export const stepSymbols = {
  contact: icon("user"),
  schedule: icon("calendar"),
  other: icon("chat-circle"),
};
const readySymbols: Record<string, SymbolValue> = {
  cuidados: icon("hand-heart"),
  participacao: icon("users-three"),
};

export const stepSymbol = (step: FormStep) =>
  step.symbol ?? readySymbols[step.id] ?? stepSymbols.other;

/** For new steps, so that they do not all look the same. */
const spareSymbols = [
  "chat-circle",
  "heart-straight",
  "book-open",
  "star",
  "leaf",
  "house",
  "briefcase",
  "sun",
  "map-pin",
  "music-notes",
].map(icon);

/** A new step, with a symbol that no other has while there is one left. */
export function blankStep(others: FormStep[]): FormStep {
  const used = others.map((s) => JSON.stringify(stepSymbol(s)));
  const symbol = spareSymbols.find((s) => !used.includes(JSON.stringify(s))) ?? stepSymbols.other;
  return { id: newId("etapa"), title: "", symbol, questions: [] };
}

/** A step without questions is not shown to who answers. */
export const visibleSteps = (config: EntryConfig) => config.steps.filter((s) => s.questions.length);

export const asksDetail = (q: Question, a: AnswerDraft) =>
  q.kind === "yesno" && a.text === "Sim" && Boolean(q.detail);

const asDate = (value: string) => value.split("-").reverse().join("/");

function textOf(q: Question, a: AnswerDraft): string {
  if (q.kind === "many") return q.options.filter((o) => a.many.includes(o)).join(", ");
  const text = a.text.trim();
  if (q.kind === "date" && text) return asDate(text);
  return asksDetail(q, a) && a.detail.trim() ? `${text}. ${a.detail.trim()}` : text;
}

/** What is missing in one step, naming the question; empty when it is complete. */
export function missingIn(step: FormStep, drafts: AnswerDrafts): { id: string; error: string }[] {
  return step.questions.flatMap((q) => {
    const a = drafts[q.id] ?? emptyAnswer;
    if (q.kind === "number" && a.text.trim() && !/^-?\d+([.,]\d+)?$/.test(a.text.trim()))
      return [{ id: q.id, error: "Escreva só o número." }];
    if (!q.required) return [];
    if (!textOf(q, a)) return [{ id: q.id, error: "Falta responder." }];
    if (asksDetail(q, a) && !a.detail.trim()) return [{ id: q.id, error: "Conte um pouco mais." }];
    return [];
  });
}

export const readAnswers = (config: EntryConfig, drafts: AnswerDrafts): Answer[] =>
  config.steps.flatMap((step) =>
    step.questions.flatMap((q) => {
      const text = textOf(q, drafts[q.id] ?? emptyAnswer);
      return text ? [{ label: q.label, text, reserved: q.reserved }] : [];
    }),
  );

/** Name and telephone: always asked, because the app needs them to recognize the person. */
export function readContact(draft: Pick<EntryRequest, "name" | "phone" | "profile">, now: Date) {
  const name = draft.name.trim().replace(/\s+/g, " ");
  if (!name) return { error: "Escreva o seu nome." };
  if (!isValidPhone(draft.phone))
    return { error: "Escreva o telefone com DDD, como (11) 98765-4321." };
  if (draft.profile?.birthday && draft.profile.birthday > dayOf(now))
    return { error: "O aniversário não pode ser uma data futura." };
  return { name, phone: formatPhone(draft.phone) };
}

export type SetupTab = "rules" | "questions" | "texts";

/** Finished setup, or the message explaining what is missing and where. */
export function readConfig<T extends EntryConfig>(
  draft: T,
): { config: T } | { error: string; where: SetupTab } {
  const name = draft.name.trim();
  if (!name) return { error: "Escreva o nome do módulo.", where: "rules" };
  const steps: FormStep[] = [];
  for (const step of draft.steps) {
    if (!step.questions.length) continue;
    const title = step.title.trim();
    if (!title) return { error: "Dê um título para cada etapa.", where: "questions" };
    const questions: Question[] = [];
    for (const q of step.questions) {
      const label = q.label.trim();
      if (!label) return { error: `Escreva a pergunta em “${title}”.`, where: "questions" };
      const choices = q.kind === "one" || q.kind === "many";
      const options = choices
        ? [...new Set(q.options.map((o) => o.trim()).filter(Boolean))]
        : q.options;
      if (choices && options.length < 2)
        return { error: `Dê pelo menos duas opções em “${label}”.`, where: "questions" };
      questions.push({ ...q, label, options, help: q.help.trim(), detail: q.detail.trim() });
    }
    steps.push({ ...step, title, questions });
  }
  if (!draft.invite.trim() || !draft.title.trim())
    return { error: "Escreva o título da página e o texto do botão.", where: "texts" };
  if (!draft.declaration.trim())
    return { error: "Escreva o que a pessoa autoriza ao enviar.", where: "texts" };
  return { config: { ...draft, name, steps } };
}

/** Moves one item up (-1) or down (1). */
export function moveItem<T>(list: T[], index: number, by: -1 | 1): T[] {
  const to = index + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[index], next[to]] = [next[to]!, next[index]!];
  return next;
}
