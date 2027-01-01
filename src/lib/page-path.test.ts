import { expect, test } from "vitest";
import { isInnerPage, isMainPage, slideOf } from "@/lib/page-path";

const at = (pathname: string, __TSR_index = 0) => ({ pathname, state: { __TSR_index } });

test("a barra no fim não muda a página", () => {
  expect(isMainPage("/comunidade/")).toBe(true);
  expect(isInnerPage("/comunidade/")).toBe(false);
  expect(isInnerPage("/comunidade/pessoas/")).toBe(true);
});

test("a página desliza para o lado de onde veio", () => {
  const main = at("/comunidade", 1);
  const group = at("/comunidade/grupos/coral", 2);
  expect(slideOf(main, group)).toEqual(["forward"]);
  expect(slideOf(group, main)).toEqual(["back"]);
  // Aberta por um link: a seta leva à página de cima, mesmo sem nada para trás.
  expect(slideOf(at("/comunidade/grupos/coral"), at("/comunidade"))).toEqual(["back"]);
});

test("entre Encontros e Comunidade, ou na mesma página, nada desliza", () => {
  expect(slideOf(at("/"), at("/comunidade", 1))).toBe(false);
  expect(slideOf(at("/comunidade/pessoas"), at("/comunidade/pessoas/", 1))).toBe(false);
  expect(slideOf(undefined, at("/comunidade/pessoas"))).toBe(false);
});
