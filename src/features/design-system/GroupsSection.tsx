import { CommunityHeading } from "@/features/community/CommunityHeading";
import { Section, Spec } from "@/features/design-system/Spec";
import { GroupCard } from "@/features/groups/GroupCard";
import { useApp } from "@/store/hooks";

/** Heading, cards and profile of the groups. */
export function GroupsSection() {
  const { groups } = useApp();
  return (
    <Section
      id="grupos"
      title="Comunidade e grupos"
      intro="Componentes reais, compartilhados com a tela Comunidade."
    >
      <Spec
        name="Cabeçalho da comunidade"
        code="CommunityHeading"
        use="Só no alto da tela Comunidade. O nome abre “Toda a comunidade”; a foto, o próprio perfil."
        rule="Rola com a página. Um nome comprido passa para outra linha, sem ser cortado."
      />
      <CommunityHeading />
      <Spec
        name="Card de grupo"
        code="GroupCard"
        use="Item da lista: ícone na cor do grupo, nome e “Você participa”. Quem administra vê também quantas pessoas."
        rule="Todos iguais, sem descrição, acessos nem ações; toda a área abre a gaveta do grupo."
      />
      {groups["coral"] && <GroupCard group={groups["coral"]} participates count={6} />}
      {groups["jovens"] && <GroupCard group={groups["jovens"]} />}
      <Spec
        name="Apresentação do grupo"
        code="GroupSheet"
        use="Gaveta do grupo, que leva a Pessoas e a Gerenciar grupo. Toque nos cards acima."
        rule="Pessoas e Gerenciar fazem a gaveta crescer até ocupar a tela; cada formulário salva sozinho e pede confirmação antes de descartar."
      />
    </Section>
  );
}
