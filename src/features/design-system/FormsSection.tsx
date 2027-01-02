import { useState } from "react";
import { defaultControls } from "@/domain/events";
import { CheckMark } from "@/components/CheckMark";
import { fieldInput, fieldLabel } from "@/components/field-styles";
import { FilterChips } from "@/components/FilterChips";
import { CheckRow } from "@/components/CheckRow";
import { OptionCard } from "@/components/OptionCard";
import { SwitchRow } from "@/components/SwitchRow";
import { Input } from "@/components/ui/input";
import { Section, Spec } from "@/features/design-system/Spec";
import { ControlsFields } from "@/features/events/ControlsFields";
import { useApp } from "@/store/hooks";

/** Fields and one pattern for each kind of choice. */
export function FormsSection() {
  const { settings } = useApp();
  const [controls, setControls] = useState({ ...defaultControls, guests: true });
  const [option, setOption] = useState<"a" | "b">("a");
  const [agreed, setAgreed] = useState(false);
  const [several, setSeveral] = useState(true);
  const [filter, setFilter] = useState<"all" | "powered">("all");
  return (
    <>
      <Section id="formularios" title="Formulários">
        <Spec
          name="Marca de escolha"
          code="CheckMark"
          use="Seleção de pessoas e opções: quadrado para várias, círculo para uma só."
          rule="Desmarcado: fundo branco, borda na cor da comunidade. Marcado: cor da comunidade."
        >
          <div className="flex gap-6">
            <CheckMark on={false} />
            <CheckMark on />
            <CheckMark round on={false} />
            <CheckMark round on />
          </div>
        </Spec>
        <Spec
          name="Campo de texto"
          code="Input · field-styles"
          use="Todos os campos do formulário."
          rule="Rótulo sempre visível acima; altura 44px; foco na cor da comunidade."
        >
          <label className={fieldLabel}>
            Título
            <Input defaultValue="Oficina de pão caseiro" className={fieldInput} />
          </label>
        </Spec>
      </Section>
      <Section
        id="escolhas"
        title="Escolhas"
        intro="Um padrão para cada tipo de escolha, igual em todos os formulários."
      >
        <Spec
          name="Cartão de opção"
          code="OptionCard"
          use="Escolher entre alternativas que precisam de explicação."
          rule="Círculo para uma só escolha, quadrado para várias. Título curto e uma frase de ajuda."
        >
          <div className="space-y-2" role="radiogroup" aria-label="Exemplo de escolha única">
            <OptionCard
              on={option === "a"}
              title="Aberta"
              help="Qualquer pessoa pode entrar ou sair."
              onSelect={() => setOption("a")}
            />
            <OptionCard
              on={option === "b"}
              title="Gerenciada"
              help="Quem administra escolhe os participantes."
              onSelect={() => setOption("b")}
            />
          </div>
          <div className="mt-3">
            <OptionCard
              multiple
              on={several}
              title="Ver todos os encontros"
              help="Exemplo de escolha múltipla."
              onSelect={() => setSeveral(!several)}
            />
          </div>
        </Spec>
        <Spec
          name="Ligar e desligar"
          code="SwitchRow"
          use="Recursos com só dois estados."
          rule="A linha inteira é tocável. O valor vem preenchido pelo nível acima e pode ser mudado. A engrenagem ao lado é só um atalho: cada coisa é configurada no próprio lugar."
        >
          <SwitchRow
            title="Convidados"
            help="Quem confirma pode levar alguém de fora."
            checked={controls.guests}
            onChange={(guests) => setControls({ ...controls, guests })}
          />
        </Spec>
        <Spec
          name="Marcar para concordar"
          code="CheckRow"
          use="Autorizações e confirmações dentro de um formulário."
          rule="Autorização nunca vem marcada. Só o que é quase sempre verdade pode vir, como o número ser WhatsApp."
        >
          <CheckRow framed checked={agreed} onChange={setAgreed}>
            Autorizo a comunidade a usar estas respostas para me receber.
          </CheckRow>
        </Spec>
        <Spec
          name="Controles do encontro"
          code="ControlsFields"
          use="O mesmo bloco na comunidade, no grupo e no encontro."
          rule="Só no encontro e no modelo. Criado do zero, começa simples; do modelo, já vem preenchido. Mudar o modelo nunca altera o que já existe."
        >
          <ControlsFields
            value={controls}
            modules={settings.modules}
            contribution="valor"
            onChange={setControls}
          />
        </Spec>
        <Spec
          name="Filtros"
          code="FilterChips"
          use="Reduzir uma lista por uma única característica."
          rule="Some quando não há o que filtrar."
        >
          <FilterChips
            label="Exemplo de filtros"
            options={[
              ["all", "Todos"],
              ["powered", "Com acessos"],
            ]}
            value={filter}
            onChange={setFilter}
          />
        </Spec>
      </Section>
    </>
  );
}
