import { Cake } from "lucide-react";
import { birthdaysAround, birthdayWhen, type BirthdayEntry } from "@/domain/birthdays";
import { ContentSheet } from "@/components/ContentSheet";
import { PersonRow } from "@/features/people/PersonRow";
import { useApp } from "@/store/hooks";

/** Only day and month, and only of whoever allows it. */
export function BirthdaysSheet({ onClose }: { onClose: () => void }) {
  const { people, now } = useApp();
  const list = birthdaysAround(people, now);
  const sections: [string, BirthdayEntry[]][] = [
    ["Hoje", list.filter((b) => b.offset === 0)],
    ["Próximos", list.filter((b) => b.offset > 0)],
    ["Últimos dias", list.filter((b) => b.offset < 0).reverse()],
  ];
  return (
    <ContentSheet
      title="Aniversariantes"
      description="Toque em alguém para mandar os parabéns."
      className="space-y-5"
      onClose={onClose}
    >
      {list.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
          <Cake aria-hidden className="h-8 w-8" />
          <p className="text-sm">Nenhum aniversário nos próximos dois meses.</p>
        </div>
      )}
      {sections.map(
        ([title, entries]) =>
          entries.length > 0 && (
            <section key={title}>
              <h3 className="text-sm font-bold">{title}</h3>
              <div className="-mx-2 mt-1">
                {entries.map(({ person, offset, label }) => (
                  <PersonRow
                    key={person.personId}
                    person={person}
                    large
                    detail={offset ? `${label} · ${birthdayWhen(offset).toLowerCase()}` : label}
                  />
                ))}
              </div>
            </section>
          ),
      )}
    </ContentSheet>
  );
}
