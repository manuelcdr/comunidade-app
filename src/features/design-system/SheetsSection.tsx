import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Section, Spec } from "@/features/design-system/Spec";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** The summary of a place is a sheet; what asks for room is a page. */
export function SheetsSection() {
  const { people } = useApp();
  return (
    <>
      <Section
        id="paginas"
        title="Páginas e gavetas"
        intro="O resumo abre em uma gaveta. O que pede espaço ocupa a tela toda. Nunca uma gaveta em cima de outra."
      >
        <Spec
          name="Gaveta que cresce"
          code="PlaceSheet"
          use="Um grupo, Toda a comunidade, aniversariantes."
          rule="Largura total no celular. Fecha no X ou arrastando. Gerenciar ou ver mais a faz crescer até ocupar a tela, e voltar a encolhe de novo."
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
          name="Página interna"
          code="InnerPage"
          use="A lista de pessoas, Acolhida, Cadastro."
          rule="Seta de voltar no alto, endereço próprio e, se houver, a ação principal fixa na base."
        >
          <Button
            asChild
            variant="ghost"
            className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            <Link to="/comunidade/aniversariantes/todos">Abrir exemplo</Link>
          </Button>
        </Spec>
        <Spec
          name="Página de preencher"
          code="FormPage"
          use="Criar encontro ou grupo, editar cadastro, configurar."
          rule="Um salvar só, sempre à vista. Voltar com algo sem salvar pergunta antes."
        >
          <Button
            asChild
            variant="ghost"
            className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            <Link to="/encontros/novo">Abrir exemplo</Link>
          </Button>
        </Spec>
        <Spec
          name="Gaveta curta"
          code="ContentSheet"
          use="Links úteis e conteúdos breves."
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
          use="Poucas perguntas rápidas, como confirmar presença com convidados."
          rule="Cancelar e Salvar fixos na base. Um formulário maior vira página."
        />
      </Section>
    </>
  );
}
