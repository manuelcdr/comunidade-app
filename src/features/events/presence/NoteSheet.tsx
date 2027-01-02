import { useState } from "react";
import type { CommunityEvent, Confirmation, Person } from "@/domain/types";
import { fieldLabel } from "@/components/field-styles";
import { FormSheet } from "@/components/FormSheet";
import { Textarea } from "@/components/ui/textarea";
import { presenceActions } from "@/store/actions/events";

/** Something to remember about a person in this event, with or without money involved. */
export function NoteSheet({
  event,
  person,
  confirmation,
  onClose,
}: {
  event: CommunityEvent;
  person: Person;
  confirmation: Confirmation;
  onClose: () => void;
}) {
  const initial = confirmation.note ?? "";
  const [note, setNote] = useState(initial);
  return (
    <FormSheet
      compact
      eyebrow={person.name}
      title="Observação"
      dirty={note.trim() !== initial}
      submitLabel="Salvar"
      onClose={onClose}
      onSubmit={() => {
        presenceActions.adjust(event.id, { person: person.personId, name: person.name }, { note });
        onClose();
      }}
    >
      <NoteField value={note} onChange={setNote} placeholder="Ex.: chega mais tarde" />
    </FormSheet>
  );
}

export function NoteField({
  value,
  onChange,
  placeholder,
  label = "O que lembrar",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label?: string;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <Textarea
        value={value}
        maxLength={200}
        rows={2}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 min-h-20 resize-none rounded-xl bg-card text-base font-normal md:text-base"
      />
      <span className="mt-1.5 block font-normal text-muted-foreground">
        Só quem cuida da lista vê.
      </span>
    </label>
  );
}
