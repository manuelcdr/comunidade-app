import { useState } from "react";
import { RotateCcw, UserPlus, X } from "lucide-react";
import { personKey } from "@/domain/people";
import { sameItems } from "@/domain/text";
import type { EventContact } from "@/domain/types";
import { Confirm } from "@/components/Confirm";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/people/PersonAvatar";

/** Organizers of the event, with the way back to the suggested ones. */
export function OrganizerSelector({
  selected,
  onChange,
  defaults,
  personalized,
  suggestionLabel,
  onOpenPicker,
}: {
  selected: EventContact[];
  onChange: (contacts: EventContact[]) => void;
  defaults: EventContact[];
  /** The person already changed the selection, so replacing it asks first. */
  personalized: boolean;
  /** "Usar responsáveis de Coral", "Usar organizadores do modelo". */
  suggestionLabel: string;
  onOpenPicker: () => void;
}) {
  const [restoreOpen, setRestoreOpen] = useState(false);
  const restore = () => onChange(defaults.map((person) => ({ ...person })));
  const differs = !sameItems(selected.map(personKey), defaults.map(personKey));
  return (
    <section className="space-y-3" aria-labelledby="organizers-heading">
      <h3 id="organizers-heading" className="text-sm font-bold">
        Organizadores
      </h3>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Organizadores selecionados">
          {selected.map((person) => (
            <div
              key={personKey(person)}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-secondary py-0.5 pl-1 text-sm text-secondary-foreground"
            >
              <PersonAvatar person={person} size="xs" className={person.photo ? "" : "bg-card"} />
              <span className="min-w-0 truncate">{person.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="relative h-8 w-8 shrink-0 rounded-full after:absolute after:-inset-1.5 after:content-['']"
                aria-label={`Remover ${person.name}`}
                title={`Remover ${person.name}`}
                onClick={() =>
                  onChange(selected.filter((other) => personKey(other) !== personKey(person)))
                }
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
      <Button
        type="button"
        variant="secondary"
        className="h-11 w-full rounded-xl"
        onClick={onOpenPicker}
      >
        <UserPlus className="h-4 w-4" aria-hidden />
        Adicionar ou alterar organizadores
      </Button>
      {differs && defaults.length > 0 && (
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 max-w-full justify-start whitespace-normal rounded-xl px-2 text-muted-foreground"
          onClick={() => {
            if (personalized) setRestoreOpen(true);
            else restore();
          }}
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          {suggestionLabel}
        </Button>
      )}
      <Confirm
        open={restoreOpen}
        title="Trocar os organizadores?"
        body="A seleção atual será substituída pelos sugeridos."
        action="Trocar"
        keep="Manter seleção"
        onCancel={() => setRestoreOpen(false)}
        onConfirm={() => {
          setRestoreOpen(false);
          restore();
        }}
      />
    </section>
  );
}
