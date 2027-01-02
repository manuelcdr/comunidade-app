import { describe, expect, test } from "vitest";
import { birthdaysAround, birthdaysByMonth } from "@/domain/birthdays";
import { createExample } from "@/example";

const now = new Date("2026-10-05T14:00:00-03:00");
const seed = createExample(now);

describe("aniversariantes", () => {
  test("respeita a escolha de cada pessoa e a ordem dos dias", () => {
    const list = birthdaysAround(seed.people, now, 7, 200);
    expect(list.map((b) => b.person.personId)).not.toContain("anselmo");
    expect(list.map((b) => b.offset)).toEqual([...list.map((b) => b.offset)].sort((a, b) => a - b));
    expect(list.find((b) => b.offset === 0)?.person.personId).toBe("lucia");
  });
  test("atravessa a virada do ano", () => {
    const person = { ...seed.people[0]!, birthday: "1990-01-02" };
    const [entry] = birthdaysAround([person], new Date("2026-12-30T12:00:00-03:00"));
    expect(entry?.offset).toBe(3);
  });
  test("o ano todo sai separado por mês, com o ano quando muda", () => {
    const born = (personId: string, birthday: string) => ({
      ...seed.people[0]!,
      personId,
      birthday,
    });
    const people = [born("a", "1990-10-20"), born("b", "1990-03-02"), born("c", "1990-03-30")];
    const months = birthdaysByMonth(birthdaysAround(people, now, 0, 357), now);
    expect(months.map((m) => [m.title, m.entries.length])).toEqual([
      ["outubro", 1],
      ["março de 2027", 2],
    ]);
  });
});
