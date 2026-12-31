import { useMemo } from "react";
import { Lock } from "lucide-react";
import { findPerson } from "@/domain/people";
import { byName, capitalize, countText, listText } from "@/domain/text";
import type { CommunityEvent, Person } from "@/domain/types";
import { PersonLine } from "@/features/events/card/PersonLine";
import { useNewcomerWords } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** Names of who confirmed. Newcomers are only counted for whoever does not welcome them. */
export function ConfirmedPeople({
  event,
  people,
  viewer,
  separate,
  seeNewcomers,
  reserved,
}: {
  event: CommunityEvent;
  people: Person[];
  viewer: string;
  /** Presents newcomers apart from the others. */
  separate: boolean;
  seeNewcomers: boolean;
  /** Participants do not see this list; only who takes care of the event does. */
  reserved: boolean;
}) {
  const words = useNewcomerWords();
  const { regular, newcomers } = useMemo(() => {
    const rows = event.confirmations
      .flatMap((c) => {
        const person = findPerson(people, c.personId);
        return person ? [{ person, guests: c.guests }] : [];
      })
      .sort((a, b) => byName(a.person, b.person));
    const isNew = (p: Person) => separate && Boolean(p.newcomer) && p.personId !== viewer;
    return {
      regular: rows.filter((r) => !isNew(r.person)),
      newcomers: rows.filter((r) => isNew(r.person)),
    };
  }, [event.confirmations, people, separate, viewer]);

  const list = (rows: typeof regular) => (
    <ul className="space-y-3">
      {rows.map(({ person, guests }) => (
        <li key={person.personId}>
          <PersonLine
            person={person}
            detail={
              guests.length
                ? `${guests.length === 1 ? "Convidado" : "Convidados"}: ${listText(guests.map((g) => g.name))}`
                : undefined
            }
            onOpen={() => ui.openPerson({ personId: person.personId })}
          />
        </li>
      ))}
    </ul>
  );
  const hiddenGuests = newcomers.reduce((sum, r) => sum + r.guests.length, 0);

  if (!event.confirmations.length)
    return <p className="text-sm text-muted-foreground">Ninguém confirmou ainda.</p>;
  return (
    <>
      {reserved && (
        <p className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Lock aria-hidden className="h-4 w-4 shrink-0" />
          Só quem cuida da presença vê estes nomes.
        </p>
      )}
      {list(regular)}
      {newcomers.length > 0 &&
        (seeNewcomers ? (
          <div className="mt-4 border-t border-border/70 pt-3">
            <p className="mb-3 text-sm font-bold text-foreground/80">
              {capitalize(words.many)} · {newcomers.length}
            </p>
            {list(newcomers)}
          </div>
        ) : (
          <p className="mt-3 text-sm font-semibold text-muted-foreground">
            {regular.length ? "e mais " : ""}
            {countText(newcomers.length, words.one, words.many)}
            {hiddenGuests > 0 && ` e ${countText(hiddenGuests, "convidado", "convidados")}`}
          </p>
        ))}
    </>
  );
}
