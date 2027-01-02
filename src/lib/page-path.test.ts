import { expect, test } from "vitest";
import { basePage, isInnerPage, isMainPage, sheetOf, slideOf, type Origin } from "@/lib/page-path";

const at = (pathname: string, __TSR_index = 0, grewFrom?: Origin) => ({
  pathname,
  state: { __TSR_index, grewFrom },
});

test("a barra no fim não muda a página", () => {
  expect(isMainPage("/comunidade/")).toBe(true);
  expect(isInnerPage("/comunidade/")).toBe(false);
  expect(isInnerPage("/comunidade/pessoas/")).toBe(true);
  expect(isInnerPage("/encontros/novo/")).toBe(true);
});

test("grupo, toda a comunidade e aniversariantes abrem em gaveta, sobre a Comunidade", () => {
  expect(sheetOf("/comunidade/grupos/coral/")).toEqual({ name: "group", id: "coral" });
  expect(sheetOf("/comunidade/geral")).toEqual({ name: "everyone" });
  expect(basePage("/comunidade/aniversariantes")).toBe("/comunidade");
  expect(sheetOf("/comunidade/grupos/coral/pessoas")).toBeNull();
  expect(isInnerPage("/comunidade/aniversariantes/todos")).toBe(true);
});

test("a gaveta cresce até virar página e encolhe na volta", () => {
  const group = at("/comunidade/grupos/coral", 2);
  const people = at("/comunidade/grupos/coral/pessoas", 3, "place");
  expect(slideOf(group, people)).toEqual(["grow"]);
  expect(slideOf(people, group)).toEqual(["shrink"]);
});

test("a página que não veio de uma gaveta desliza para o lado de onde veio", () => {
  const main = at("/comunidade", 1);
  const welcome = at("/comunidade/acolhida", 2);
  expect(slideOf(main, welcome)).toEqual(["forward"]);
  expect(slideOf(welcome, main)).toEqual(["back"]);
  expect(slideOf(at("/", 1), at("/encontros/cafe/editar", 2))).toEqual(["forward"]);
  expect(slideOf(at("/encontros/cafe/editar", 2), at("/", 1))).toEqual(["back"]);
  // Aberta por um link: a seta leva à página de cima, mesmo sem nada para trás.
  expect(slideOf(at("/comunidade/acolhida"), at("/comunidade"))).toEqual(["back"]);
});

test("entre as páginas principais, ou ao abrir uma gaveta, a página não desliza", () => {
  expect(slideOf(at("/"), at("/comunidade", 1))).toBe(false);
  expect(slideOf(at("/comunidade"), at("/comunidade/grupos/coral", 1))).toBe(false);
  expect(slideOf(undefined, at("/comunidade/pessoas"))).toBe(false);
});
