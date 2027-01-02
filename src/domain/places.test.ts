import { describe, expect, test } from "vitest";
import {
  addToMenu,
  canLeaveMenu,
  canMoveUp,
  menuOf,
  moveUp,
  placesFor,
  removeFromMenu,
} from "@/domain/places";
import { everyoneOf } from "@/domain/people";
import { createContext } from "@/domain/permissions";
import type { CommunitySettings, ModuleKey, PlaceKey } from "@/domain/types";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);

function community(menu: PlaceKey[], off: ModuleKey[] = []): CommunitySettings {
  const modules = { ...seed.settings.modules };
  for (const key of off) modules[key] = false;
  return { ...seed.settings, menu, modules };
}
const seenBy = (viewer: string, s: CommunitySettings) =>
  placesFor(
    s,
    createContext({
      groups: seed.groups,
      everyone: everyoneOf(seed.people),
      viewer,
      modules: s.modules,
      now,
    }),
  );

describe("menu de baixo", () => {
  test("uma comunidade nova começa com os encontros", () => {
    expect(seenBy("cida", seed.settings)).toEqual({
      menu: ["events"],
      home: "events",
      inCommunity: ["birthdays", "links", "welcome"],
    });
  });

  test("os encontros podem sair do menu, e viram um cartão na Comunidade", () => {
    const seen = seenBy("cida", community(["birthdays"]));
    expect(seen.home).toBe("birthdays");
    expect(seen.inCommunity).toContain("events");
  });

  test("o que é só da equipe não aparece para os outros, no menu nem na Comunidade", () => {
    const s = community(["events", "welcome", "links"]);
    expect(seenBy("cida", s).menu).toEqual(["events", "welcome", "links"]);
    expect(seenBy("anselmo", s)).toEqual({
      menu: ["events", "links"],
      home: "events",
      inCommunity: ["birthdays"],
    });
  });

  test("o primeiro é sempre algo que todos veem", () => {
    expect(menuOf(community(["welcome", "links"]))).toEqual(["links", "welcome"]);
    expect(menuOf(community([]))).toEqual(["events"]);
    expect(menuOf(community([], ["events"]))).toEqual(["birthdays"]);
  });

  test("desligar um recurso o tira do menu; ligar de novo devolve o lugar", () => {
    expect(menuOf(community(["events", "birthdays"], ["events"]))).toEqual(["birthdays"]);
    expect(menuOf(community(["events", "birthdays"]))).toEqual(["events", "birthdays"]);
  });

  test("sem nenhum link, só quem administra encontra a tela, e fora do menu", () => {
    const s = { ...community(["links", "birthdays"]), links: [] };
    for (const viewer of ["cida", "anselmo"]) {
      expect(seenBy(viewer, s).home).toBe("birthdays");
      expect(seenBy(viewer, s).menu).not.toContain("links");
    }
    expect(seenBy("cida", s).inCommunity).toContain("links");
    expect(seenBy("anselmo", s).inCommunity).not.toContain("links");
  });

  test("com tudo desligado, o app abre na Comunidade", () => {
    const s = community(["events"], ["events", "birthdays", "links"]);
    expect(seenBy("anselmo", s)).toEqual({ menu: [], home: null, inCommunity: [] });
    expect(seenBy("cida", { ...s, menu: ["welcome"] }).home).toBeNull();
  });
});

describe("escolher o menu", () => {
  test("cabem três, sem repetir", () => {
    expect(addToMenu(community(["events"]), "links")).toEqual(["events", "links"]);
    expect(addToMenu(community(["events"]), "events")).toEqual(["events"]);
    const full = community(["events", "links", "welcome"]);
    expect(addToMenu(full, "birthdays")).toEqual(full.menu);
  });

  test("sempre fica algo que todos veem", () => {
    const s = community(["events", "welcome"]);
    expect(canLeaveMenu(s, "events")).toBe(false);
    expect(removeFromMenu(s, "events")).toEqual(s.menu);
    expect(removeFromMenu(s, "welcome")).toEqual(["events"]);
    // O próximo que todos veem passa a abrir o app.
    expect(removeFromMenu(community(["events", "welcome", "links"]), "events")).toEqual([
      "links",
      "welcome",
    ]);
  });

  test("a ordem muda, mas a equipe não passa na frente de todos", () => {
    const s = community(["events", "welcome", "links"]);
    expect(canMoveUp(s, "events")).toBe(false);
    expect(canMoveUp(s, "welcome")).toBe(false);
    expect(moveUp(s, "links")).toEqual(["events", "links", "welcome"]);
    expect(moveUp(community(["events", "links"]), "links")).toEqual(["links", "events"]);
  });
});
