import type { BirthdayEntry } from "@/domain/birthdays";
import { relativeDay } from "@/domain/dates";
import { PersonRow } from "@/features/people/PersonRow";

/** People whose birthdays come together: today, this week, a month. */
export function BirthdayList({ title, entries }: { title: string; entries: BirthdayEntry[] }) {
  if (!entries.length) return null;
  return (
    <section>
      <h2 className="text-sm font-bold first-letter:uppercase">{title}</h2>
      <div className="-mx-2 mt-1">
        {entries.map(({ person, offset, label }) => (
          <PersonRow
            key={person.personId}
            person={person}
            large
            detail={offset ? `${label} · ${relativeDay(offset).toLowerCase()}` : label}
          />
        ))}
      </div>
    </section>
  );
}
