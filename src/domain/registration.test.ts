import { describe, expect, test } from "vitest";
import { deactivatePerson, readRegistration } from "@/domain/registration";
import { createExample } from "@/example";

test("desativar tira a pessoa dos grupos e do que ainda vai acontecer, e guarda o histórico", () => {
  const real = new Date();
  const today = { ...createExample(real) };
  const past = today.events.filter((e) => e.date <= real);
  const after = { ...today, ...deactivatePerson(today, "lucia", "cida", real) };
  expect(after.people.find((p) => p.personId === "lucia")?.active).toBe(false);
  for (const g of Object.values(after.groups))
    expect([...g.members, ...g.admins, ...g.responsibles]).not.toContain("lucia");
  for (const e of after.events)
    expect(e.confirmations.some((c) => c.personId === "lucia")).toBe(
      past.some((old) => old.id === e.id && old.confirmations.some((c) => c.personId === "lucia")),
    );
});

describe("salvar um cadastro", () => {
  const now = new Date("2026-10-05T14:00:00-03:00");
  const { people } = createExample(now);
  const bia = people.find((p) => p.personId === "bia")!;
  const read = (patch: object, namesOwner = true) =>
    readRegistration({ ...bia, ...patch }, { people, now, namesOwner });

  test("arruma o nome, o telefone e as iniciais", () => {
    expect(read({ name: "  Beatriz   Lima ", phone: "11981553308" })).toMatchObject({
      person: { name: "Beatriz Lima", initials: "BL", phone: "(11) 98155-3308" },
    });
  });
  test("explica o que falta", () => {
    expect(read({ name: " " })).toHaveProperty("error");
    expect(read({ phone: "123" })).toHaveProperty("error");
    expect(read({ birthday: "2026-10-06" })).toHaveProperty("error");
    expect(read({ birthday: "2026-10-05" })).toHaveProperty("person");
  });
  test("só quem cuida dos cadastros fica sabendo de quem é o telefone repetido", () => {
    const other = people.find((p) => p.personId === "lucia")!;
    const result = (named: boolean) => read({ phone: other.phone }, named) as { error: string };
    expect(result(true).error).toContain(other.name);
    expect(result(false).error).not.toContain(other.name);
  });
});
