import { useMemo } from "react";
import { Lock } from "lucide-react";
import { findPerson } from "@/domain/people";
import { apartGroups, permissionsFor } from "@/domain/permissions";
import { byName, countText, listText } from "@/domain/text";
import type { CommunityEvent, Person } from "@/domain/types";
import { PersonLine } from "@/features/events/card/PersonLine";
import { useRules } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** Names of who confirmed. Groups shown apart are only counted for who does not take care of them. */
export function ConfirmedPeople({
  event,
  people,
  reserved,
}: {
  event: CommunityEvent;
  people: Person[];
  /** Participants do not see this list; only who takes care of the event does. */
  reserved: boolean;
}) {
  const ctx = useRules();
  const { regular, apart } = useMemo(() => {
    let regular = event.confirmations
      .flatMap((c) => {
        const person = findPerson(people, c.personId);
        return person ? [{ person, guests: c.guests }] : [];
      })
      .sort((a, b) => byName(a.person, b.person));
    // Who is in two of them stays in the one that keeps the name.
    const groups = apartGroups(event, ctx).sort(
      (a, b) => Number(a.seesNames) - Number(b.seesNames),
    );
    const apart = groups.flatMap(({ group, people: inside, seesNames }) => {
      const rows = regular.filter((r) => inside.includes(r.person.personId));
      regular = regular.filter((r) => !rows.includes(r));
      return rows.length ? [{ group, rows, seesNames }] : [];
    });
    return { regular, apart };
  }, [event, people, ctx]);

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
  const hidden = apart.filter((a) => !a.seesNames);
  const hiddenGuests = hidden.flatMap((a) => a.rows).reduce((sum, r) => sum + r.guests.length, 0);
  /** A private group is not given away to who does not know it. */
  const counted = ({ group, rows }: (typeof apart)[number]) =>
    permissionsFor(ctx, group.id).canSee
      ? `${rows.length} de ${group.name}`
      : countText(rows.length, "pessoa", "pessoas");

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
      {apart
        .filter((a) => a.seesNames)
        .map(({ group, rows }) => (
          <div key={group.id} className="mt-4 border-t border-border/70 pt-3">
            <p className="mb-3 text-sm font-bold text-foreground/80">
              {group.name} · {rows.length}
            </p>
            {list(rows)}
          </div>
        ))}
      {hidden.length > 0 && (
        <p className="mt-3 text-sm font-semibold text-muted-foreground">
          {regular.length ? "e mais " : ""}
          {listText([
            ...hidden.map(counted),
            ...(hiddenGuests ? [countText(hiddenGuests, "convidado", "convidados")] : []),
          ])}
        </p>
      )}
    </>
  );
}
