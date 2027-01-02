import { describe, expect, test } from "vitest";
import { createExample } from "@/example";
import { readSettings, toAbout } from "@/domain/settings";
import { COMMUNITY } from "@/domain/types";

const { settings, groups } = createExample(new Date("2026-10-05T14:00:00-03:00"));
const about = toAbout(groups[COMMUNITY]!);

describe("configurar a comunidade", () => {
  test("guarda apresentação, responsáveis e WhatsApp, sem espaços sobrando", () => {
    const result = readSettings(settings, {
      ...about,
      description: "  Bem-vindos.  ",
      responsibles: ["rosa"],
    });
    expect(result).toMatchObject({
      about: { description: "Bem-vindos.", whatsapp: about.whatsapp, responsibles: ["rosa"] },
    });
  });

  test("o WhatsApp pode ficar vazio, mas não pode ser outro endereço", () => {
    expect(readSettings(settings, { ...about, whatsapp: " " })).toMatchObject({
      about: { whatsapp: undefined },
    });
    expect(readSettings(settings, { ...about, whatsapp: "https://exemplo.com" })).toMatchObject({
      where: "contato",
    });
  });

  test("não mexe no que é configurado em cada recurso", () => {
    const result = readSettings(settings, about);
    if ("error" in result) throw new Error(result.error);
    const own = ["name", "tagline", "symbol", "theme", "modules", "menu"];
    expect(Object.keys(result.settings)).toEqual(own);
  });
});
