import { expect, test } from "vitest";
import { readLinks, webAddress } from "@/domain/links";
import type { UsefulLink } from "@/domain/types";

test("links: só endereços da internet são aceitos", () => {
  expect(webAddress("exemplo.com/fotos")).toBe("https://exemplo.com/fotos");
  expect(webAddress("javascript:alert(1)")).toBeNull();
  expect(webAddress("duas palavras")).toBeNull();
});

test("link sem nome ou com endereço errado explica o que falta", () => {
  const link: UsefulLink = {
    id: "1",
    title: "Fotos",
    kind: "link",
    value: "exemplo.com",
    symbol: { kind: "icon", name: "globe-hemisphere-west" },
  };
  expect(readLinks([link])).toMatchObject({ links: [{ value: "https://exemplo.com/" }] });
  expect(readLinks([{ ...link, title: " " }])).toHaveProperty("error");
  expect(readLinks([{ ...link, value: "duas palavras" }])).toHaveProperty("error");
});
