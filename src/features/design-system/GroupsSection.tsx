import { COMMUNITY, type GroupId } from "@/domain/types";
import { Section, Spec } from "@/features/design-system/Spec";
import { GroupCard } from "@/features/groups/GroupCard";
import { AppHeader } from "@/features/shell/AppHeader";
import { useApp } from "@/store/hooks";

/** Header, cards and profile of the groups. */
export function GroupsSection({ onGroup }: { onGroup: (id: GroupId) => void }) {
  const { groups } = useApp();
  return (
    <Section
      id="grupos"
      title="Comunidade e grupos"
      intro="Componentes reais, compartilhados com a tela Comunidade."
    >
      <Spec
        name="Cabeçalho da comunidade"
        code="AppHeader"
        use="O mesmo cabeçalho em Encontros e Comunidade."
        rule="Preserva identidade, saudação e acesso pelo avatar."
      />
      <AppHeader />
      <Spec
        name="Card de grupo"
        code="GroupCard"
        use="Item da lista: ícone na cor do grupo, nome e “Você participa”."
        rule="Sem descrição nem ações; toda a área abre o perfil do grupo."
      />
      {groups["coral"] && (
        <GroupCard group={groups["coral"]} participates onOpen={(g) => onGroup(g.id)} />
      )}
      {groups["jovens"] && <GroupCard group={groups["jovens"]} onOpen={(g) => onGroup(g.id)} />}
      <Spec
        name="Toda a comunidade"
        code="GroupCard · comunidade"
        use="Apresentação geral, separada da busca por grupos."
        rule="Não oferece entrada ou saída."
      />
      <GroupCard group={groups[COMMUNITY]!} onOpen={(g) => onGroup(g.id)} />
      <Spec
        name="Apresentação do grupo"
        code="GroupSheet"
        use="Perfil do grupo com Pessoas e Gerenciar grupo na mesma gaveta. Toque nos cards acima."
        rule="Voltar retorna ao perfil; cada formulário salva sozinho e pede confirmação antes de descartar."
      />
    </Section>
  );
}
