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
      where: "contact",
    });
  });

  test("erro em um link leva para a mesma aba do contato", () => {
    const links = [{ ...settings.links[0]!, title: "" }];
    expect(readSettings({ ...settings, links }, about)).toMatchObject({ where: "contact" });
  });
});
