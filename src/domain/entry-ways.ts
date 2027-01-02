/** The ways into a community: as many as it wants, each with its name, link, form and rules. */
import { newId } from "@/domain/ids";
import { receivesPeople } from "@/domain/stays";
import { talkWords } from "@/domain/terms";
import { plain } from "@/domain/text";
import type {
  CommunityData,
  CommunitySettings,
  EntrySetup,
  EntryWay,
  GroupId,
  GroupMap,
  GroupState,
  Question,
  TermChoice,
  WayId,
} from "@/domain/types";

export const wayOf = (setup: EntrySetup, id: WayId | undefined) =>
  setup.ways.find((way) => way.id === id);

/** The ones a community has today. */
export const currentWays = (setup: EntrySetup) => setup.ways.filter((way) => !way.removed);

/** The ones whose public page is in use. */
export const openWays = ({
  settings,
  entrySetup,
}: Pick<CommunityData, "settings" | "entrySetup">): EntryWay[] =>
  settings.modules.welcome ? currentWays(entrySetup).filter((way) => way.on) : [];

/** In a community that turned events off, there is no first one to choose. */
export const wayIn = (settings: Pick<CommunitySettings, "modules">, way: EntryWay): EntryWay => ({
  ...way,
  chooseEvent: way.chooseEvent && settings.modules.events,
});

/** Where whoever enters this way goes, when the group may still receive people like this. */
export function groupOfWay(groups: GroupMap, way: EntryWay | undefined): GroupState | undefined {
  const group = way?.group ? groups[way.group] : undefined;
  return receivesPeople(group) ? group : undefined;
}

/** The links that bring people to this group. */
export const waysTo = (setup: EntrySetup, id: GroupId) =>
  currentWays(setup).filter((way) => way.group === id);

/** How to call the talks of several ways together: by their name, when they all use the same. */
export function commonTalkTerm(setup: EntrySetup): TermChoice {
  const terms = currentWays(setup)
    .filter((way) => way.talk)
    .map((way) => way.talkTerm);
  const names = new Set(terms.map((term) => talkWords(term).many));
  return names.size === 1 ? terms[0]! : "conversa";
}

/* ---------- Setting them up ---------- */

/** Names of pages beside the ones of the ways in. */
const taken = ["nova"];

/** "Quero conhecer" → "quero-conhecer". */
function addressFor(name: string, ways: EntryWay[]): WayId {
  const base =
    plain(name)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "entrada";
  const used = new Set([...taken, ...ways.map((way) => way.id)]);
  for (let n = 1; ; n++) {
    const id = n === 1 ? base : `${base}-${n}`;
    if (!used.has(id)) return id;
  }
}

/** A way without `id` is new: its address comes from the name and stays when the name changes. */
export function saveWay(setup: EntrySetup, way: EntryWay): EntrySetup {
  if (!way.id)
    return { ...setup, ways: [...setup.ways, { ...way, id: addressFor(way.name, setup.ways) }] };
  return { ...setup, ways: setup.ways.map((other) => (other.id === way.id ? way : other)) };
}

/** What already came by it goes on by the same rules, so then it is only taken out of sight. */
export function removeWay(
  { entrySetup: setup, requests, talks }: Pick<CommunityData, "entrySetup" | "requests" | "talks">,
  id: WayId,
): EntrySetup {
  const used = requests.some((r) => r.way === id) || talks.some((t) => t.way === id);
  return {
    ...setup,
    ways: used
      ? setup.ways.map((way) => (way.id === id ? { ...way, on: false, removed: true } : way))
      : setup.ways.filter((way) => way.id !== id),
  };
}

export const question = (q: Pick<Question, "id" | "label"> & Partial<Question>): Question => ({
  kind: "short",
  help: "",
  required: false,
  reserved: false,
  options: [],
  detail: "",
  ...q,
});

/** Short on purpose, and ready to be used: the community changes what it wants. */
export const blankWay = (): EntryWay => ({
  id: "",
  name: "",
  on: true,
  profile: false,
  invite: "Quero participar",
  title: "Participe com a gente",
  intro: "Responda a algumas perguntas. Alguém da comunidade lê e fala com você.",
  closedText: "Ainda não temos a próxima data. Atualizamos esta página sempre: volte em breve.",
  steps: [
    {
      id: newId("etapa"),
      title: "Sobre você",
      questions: [
        question({ id: newId("pergunta"), label: "Como conheceu a comunidade?" }),
        question({
          id: newId("pergunta"),
          label: "Você já participa com a gente?",
          kind: "yesno",
          detail: "Desde quando?",
        }),
      ],
    },
  ],
  declaration: "Autorizo a comunidade a usar estas respostas para me receber.",
  farewell: "Alguém da comunidade vai ler o seu pedido e falar com você.",
  keepDays: 0,
  talk: false,
  talkTerm: "conversa",
  talkInfo: "",
  chooseEvent: false,
  answersFor: "team",
});
