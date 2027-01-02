import { Link } from "@tanstack/react-router";
import type { PlaceKey } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { Section, Spec } from "@/features/design-system/Spec";
import { MenuBar } from "@/features/shell/MenuBar";
import { menuEntries } from "@/features/shell/menu-entries";
import { useApp } from "@/store/hooks";
import { ui } from "@/store/ui-store";

/** The summary of a place is a sheet; what asks for room is a page. */
export function SheetsSection() {
  const app = useApp();
  const { people } = app;
  return (
    <>
      <Section
        id="paginas"
        title="Páginas e gavetas"
        intro="O resumo abre em uma gaveta. O que pede espaço ocupa a tela toda. Nunca uma gaveta em cima de outra."
      >
        <Spec
          name="Menu de baixo"
          code="MenuBar"
          use="Até 3 recursos escolhidos pela comunidade, e Comunidade."
          rule="Nunca rola para o lado. Com 2 itens, o ícone fica ao lado do nome; com 3 ou 4, em cima, todos da mesma largura. O primeiro abre o app."
        >
          <div className="-mx-4 space-y-3 bg-secondary px-1 py-4">
            {([["events"], ["events", "birthdays", "welcome"]] as PlaceKey[][]).map((menu) => (
              <div key={menu.length} aria-hidden className="flex justify-center">
                <MenuBar items={menuEntries(app, menu, "events")}>
                  {({ key }, className, content) => (
                    <span key={key} className={className}>
                      {content}
                    </span>
                  )}
                </MenuBar>
              </div>
            ))}
          </div>
        </Spec>
        <Spec
          name="Gaveta que cresce"
          code="PlaceSheet"
          use="Um grupo, Toda a comunidade, aniversariantes, links úteis."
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
          use="A lista de pessoas, um pedido de entrada."
          rule="Seta de voltar no alto, endereço próprio e, se houver, a ação principal fixa na base."
        >
          <Button
            asChild
            variant="ghost"
            className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            <Link to="/comunidade/pessoas">Abrir exemplo</Link>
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
          use="Modo de teste e conteúdos breves."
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
