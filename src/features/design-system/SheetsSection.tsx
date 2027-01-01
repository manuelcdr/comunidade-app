import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Section, Spec } from "@/features/design-system/Spec";
import { EventFormSheet } from "@/features/events/form/EventFormSheet";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** What is a place is a page; what is quick is a sheet. */
export function SheetsSection() {
  const { people } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  return (
    <>
      <Section
        id="paginas"
        title="Páginas e gavetas"
        intro="O que é um lugar vira página. O que é rápido abre em uma gaveta, e nunca uma gaveta em cima de outra."
      >
        <Spec
          name="Página interna"
          code="InnerPage"
          use="Um grupo, a lista de pessoas, as configurações."
          rule="Seta de voltar no alto, endereço próprio e, se houver, a ação principal fixa na base."
        >
          <Button
            asChild
            variant="ghost"
            className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            <Link to="/comunidade/geral">Abrir exemplo</Link>
          </Button>
        </Spec>
        <Spec
          name="Página de preencher"
          code="FormPage"
          use="Criar grupo, configurar a comunidade."
          rule="Um salvar só, sempre à vista. Voltar com algo sem salvar pergunta antes."
        />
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
