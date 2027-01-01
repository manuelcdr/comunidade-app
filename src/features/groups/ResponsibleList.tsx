import { findPerson } from "@/domain/people";
import { PersonRow } from "@/features/people/PersonRow";
import { useApp } from "@/store/hooks";

/** People to talk to about a group or about the whole community. */
export function ResponsibleList({ title, ids }: { title: string; ids: string[] }) {
  const { people } = useApp();
  if (!ids.length) return null;
  return (
    <section>
      <h3 className="px-2 text-sm font-bold">{title}</h3>
      <p className="px-2 text-xs text-muted-foreground">Referências para dúvidas e contato.</p>
      <div className="mt-1">
        {ids.map((id) => {
          const person = findPerson(people, id);
          return person && <PersonRow key={id} person={person} reference />;
        })}
      </div>
    </section>
  );
}
