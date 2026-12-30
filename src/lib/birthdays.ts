import type { Person } from "@/data/community";
import { spParts } from "@/lib/sp-date";

export interface BirthdayEntry {
  person: Person;
  /** Days from today; negative for the last few days. */
  offset: number;
  /** "12 de março" — never the year. */
  label: string;
}

const DAY = 86_400_000;
const utc = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d);

/** 29/02 is celebrated on 28/02 in common years. */
function occurrence(year: number, month: number, day: number) {
  const leap = new Date(utc(year, 2, 29)).getUTCMonth() === 1;
  return utc(year, month, month === 2 && day === 29 && !leap ? 28 : day);
}

export function birthdayLabel(birthday: string) {
  const [, m, d] = birthday.split("-").map(Number);
  if (!m || !d) return "";
  return new Date(utc(2024, m, d)).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** Active people who allow it, from `back` days ago to `ahead` days from now, closest first. */
export function birthdaysAround(
  people: Person[],
  now: Date,
  back = 7,
  ahead = 60,
): BirthdayEntry[] {
  const [y, mo, da] = spParts(now).date.split("-").map(Number) as [number, number, number];
  const today = utc(y, mo, da);
  return people
    .filter((p) => p.active && p.birthday && p.privacy.birthday)
    .flatMap((person) => {
      const [, m, d] = person.birthday!.split("-").map(Number);
      if (!m || !d) return [];
      const offsets = [y - 1, y, y + 1]
        .map((year) => Math.round((occurrence(year, m, d) - today) / DAY))
        .filter((o) => o >= -back && o <= ahead);
      return offsets.map((offset) => ({ person, offset, label: birthdayLabel(person.birthday!) }));
    })
    .sort((a, b) => a.offset - b.offset || a.person.name.localeCompare(b.person.name, "pt-BR"));
}
