import { COMMUNITY } from "@/data/community";
import type { AccessKey, ColorKey, GroupMap, GroupState } from "@/lib/group-rules";
import { normalizeName } from "@/lib/people";
import type { Words } from "@/lib/terms";

/** Symbol tinted with the group color (event cards). */
export const colorText: Record<ColorKey, string> = {
  primary: "text-primary",
  jovens: "text-grp-jovens",
  coral: "text-grp-coral",
  acolhimento: "text-grp-acolhimento",
  oracao: "text-grp-oracao",
  convivencia: "text-grp-convivencia",
};

/** Solid group color behind the symbol, with the contrasting symbol color. */
export const colorSolid: Record<ColorKey, string> = {
  primary: "bg-primary text-primary-foreground",
  jovens: "bg-grp-jovens text-primary-foreground",
  coral: "bg-grp-coral text-primary-foreground",
  acolhimento: "bg-grp-acolhimento text-primary-foreground",
  oracao: "bg-grp-oracao text-primary-foreground",
  convivencia: "bg-grp-convivencia text-foreground",
};

export const colorLabels: Record<ColorKey, string> = {
  primary: "Cor da comunidade",
  jovens: "Laranja",
  coral: "Azul",
  acolhimento: "Rosa",
  oracao: "Verde",
  convivencia: "Mostarda",
};

/** Searches regular groups by name; the whole community is always presented apart. */
export function findGroups(groups: GroupMap, query: string): GroupState[] {
  const term = normalizeName(query);
  return Object.values(groups)
    .filter((g) => g.id !== COMMUNITY && normalizeName(g.name).includes(term))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export interface AccessText {
  /** Card line: "Dá acesso a: …". */
  short: string;
  /** Completes "Quem participa poderá …". */
  verb: string;
  help: string;
}

export const accessTexts = (w: Words): Record<AccessKey, AccessText> => ({
  see_all_events: {
    short: `ver tod${w.o}s ${w.o}s ${w.many}`,
    verb: `ver ${w.o}s ${w.many} de todos os grupos`,
    help: "Só para acompanhar. Confirmar presença continua sendo de quem é convidado.",
  },
  manage_events: {
    short: w.many,
    verb: `criar e editar ${w.many} para qualquer grupo ou para todos`,
    help: "Sem este acesso, cada administrador cria só para o próprio grupo.",
  },
  manage_attendance: {
    short: "presença",
    verb: `fazer a chamada e corrigir presenças em qualquer ${w.one}`,
    help: "Inclui e retira pessoas, mesmo depois do início. Fica registrado quem mudou.",
  },
  manage_payments: {
    short: "pagamentos",
    verb: `marcar quem já pagou em qualquer ${w.one} com valor`,
    help: "Vê o total previsto e o recebido.",
  },
  manage_templates: {
    short: "modelos",
    verb: `criar e editar os modelos de ${w.one}`,
    help: `Os modelos ficam à disposição de quem cria ${w.many}.`,
  },
  see_newcomers: {
    short: "novatos",
    verb: "ver o nome dos novatos que confirmaram presença",
    help: "As outras pessoas veem só quantos são.",
  },
  manage_people: {
    short: "cadastro de pessoas",
    verb: "cadastrar pessoas e corrigir dados",
    help: "Vê a lista completa da comunidade.",
  },
  manage_community: {
    short: "configurações",
    verb: "mudar o nome, as cores, os recursos e os links da comunidade",
    help: "Vale para todo o app.",
  },
  manage_groups: {
    short: "grupos e acessos",
    verb: "criar grupos, escolher participantes e dar acessos",
    help: "Só consegue dar os acessos que também tem.",
  },
});

export const listText = (items: string[]) =>
  items.length < 2
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
