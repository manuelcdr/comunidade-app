import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Section, Spec } from "@/features/design-system/Spec";
import { EventFormSheet } from "@/features/events/form/EventFormSheet";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** The two sizes of bottom sheet. */
export function SheetsSection() {
  const { people } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  return (
    <>
      <Section
        id="gavetas"
        title="Gavetas"
        intro="Painéis que sobem da base da tela, sempre com fundo escurecido."
      >
        <Spec
          name="Gaveta curta"
          code="ContentSheet"
          use="Perfil de pessoa e conteúdos breves."
          rule="Altura automática pelo conteúdo."
        >
          <Button
            variant="ghost"
            onClick={() => ui.openPerson({ personId: people[0]!.personId })}
            className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            Abrir exemplo
          </Button>
        </Spec>
        <Spec
          name="Gaveta longa"
          code="FormSheet"
          use="Formulários (criar/editar encontro)."
          rule="Estágio único de 94% da tela; rolagem interna; Cancelar e Salvar fixos na base."
        >
          <Button
            variant="ghost"
            onClick={() => setFormOpen(true)}
            className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            Abrir exemplo
          </Button>
        </Spec>
      </Section>
      {formOpen && <EventFormSheet onClose={() => setFormOpen(false)} onSave={() => {}} />}
    </>
  );
}
