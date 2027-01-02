import { Cake } from "lucide-react";
import { birthdaysAround, birthdaysByMonth } from "@/domain/birthdays";
import { BirthdayList } from "@/features/people/BirthdayList";
import { InnerPage, PageGate } from "@/features/shell/InnerPage";
import { useApp } from "@/store/hooks";

const parent = "/comunidade/aniversariantes";

/** The whole year, from the last few days on. Only day and month, and only of whoever allows it. */
export function BirthdaysPage() {
  const { birthdays } = useApp().settings.modules;
  return (
    <PageGate parent={parent} title="Aniversariantes" allowed={birthdays}>
      <Birthdays />
    </PageGate>
  );
}

function Birthdays() {
  const { people, now } = useApp();
  const recent = birthdaysAround(people, now, 7, -1);
  // Those of the last few days are not repeated at the end of the year ahead.
  const ahead = birthdaysAround(people, now, 0, 357);
  return (
    <InnerPage parent={parent} title="Aniversariantes">
      <div className="flex-1 space-y-6 px-5 pb-8 pt-4">
        {recent.length + ahead.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-muted-foreground">
            <Cake aria-hidden className="h-8 w-8" />
            <p className="text-sm">Nenhum aniversário para mostrar.</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Toque em alguém para mandar os parabéns.</p>
        )}
        <BirthdayList title="Últimos dias" entries={recent.reverse()} />
        <BirthdayList title="Hoje" entries={ahead.filter((b) => b.offset === 0)} />
        {birthdaysByMonth(
          ahead.filter((b) => b.offset > 0),
          now,
        ).map(({ key, title, entries }) => (
          <BirthdayList key={key} title={title} entries={entries} />
        ))}
      </div>
    </InnerPage>
  );
}
