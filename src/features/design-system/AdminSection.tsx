import { Copy, Pencil, Users } from "lucide-react";
import type { GroupId } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { Section, Spec } from "@/features/design-system/Spec";
import { GroupCard } from "@/features/groups/GroupCard";
import { useApp } from "@/store/hooks";

/** Where the tools of whoever administers are. */
export function AdminSection({ onGroup }: { onGroup: (id: GroupId) => void }) {
  const { groups } = useApp();
  const powered = Object.values(groups).find((g) => g.accesses.length > 0);
  return (
    <Section
      id="admin"
      title="Ações administrativas"
      intro="Quem administra encontra suas ferramentas sempre no mesmo lugar, sem atrapalhar quem só participa."
    >
      <Spec
        name="Engrenagem administrativa"
        code="AdminMenu"
        use="Canto superior direito de cards de encontro, perfil de grupo e perfil de pessoa."
        rule="Só aparece para quem tem permissão. Botão discreto (ghost, 44×44px, ícone 20px, cor suave), nunca desloca nem empurra outros elementos. Ver a engrenagem significa: aqui há algo para administrar."
      >
        <div className="relative rounded-2xl border border-border/80 bg-background p-4 pr-14">
          <div className="absolute right-2 top-2">
            <AdminMenu
              label="Exemplo de gestão"
              items={[
                { label: "Editar encontro", icon: Pencil, onSelect: () => {} },
                { label: "Copiar encontro", icon: Copy, onSelect: () => {} },
                { label: "Presença", icon: Users, onSelect: () => {} },
              ]}
            />
          </div>
          <p className="font-display text-lg font-semibold">Ensaio do coral</p>
          <p className="text-sm text-muted-foreground">Toque na engrenagem para ver o menu.</p>
        </div>
      </Spec>
      <Spec
        name="Menu contextual"
        code="AdminMenu · itens"
        use="Lista curta de ações que abre sobreposta, próxima da engrenagem."
        rule="Não desloca a tela. Fecha ao escolher, tocar fora ou Esc. Um menu aberto por vez. Itens com ícone 16px, texto 14px, altura mínima 44px. Ação sem volta fica por último, em vermelho. Opções sem permissão ficam ocultas; sem nenhuma opção, a engrenagem some."
      />
      <Spec
        name="Separação entre participar e administrar"
        code="regra"
        use="Ações de membro (confirmar presença, participar, WhatsApp) ficam visíveis no corpo; gestão fica só na engrenagem."
        rule="Ser responsável ou organizador de um encontro não dá permissão de editar."
      />
      <Spec
        name="Escudo de acessos"
        code="GroupIcon · shield"
        use="Marca os grupos que dão acessos aos participantes, com a frase “Dá acesso a…” no card."
        rule="Só quem administra grupos e acessos vê o escudo e a frase. Para as outras pessoas, o grupo é igual a qualquer outro."
      >
        {powered && <GroupCard group={powered} seeAccesses onOpen={() => onGroup(powered.id)} />}
      </Spec>
    </Section>
  );
}
