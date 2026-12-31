import { useState } from "react";
import { Ban, CheckCircle2, Hourglass, MessageCircle, Users } from "lucide-react";
import { Disclosure } from "@/components/Disclosure";
import { Button } from "@/components/ui/button";
import { Section, Spec } from "@/features/design-system/Spec";
import { ConfirmedButton } from "@/features/events/card/ConfirmedButton";
import { StatusBanner } from "@/features/events/card/StatusBanner";

/** Buttons, states and how they move. */
export function ButtonsSection() {
  const [confirmed, setConfirmed] = useState(true);
  return (
    <>
      <Section
        id="botoes"
        title="Botões e estados"
        intro="Botões e faixas de estado têm a mesma largura e altura (44px) na área de ação do card."
      >
        <Spec
          name="Botão primário"
          code="Button"
          use="A ação principal da tela ou do card."
          rule="Apenas um por bloco."
        >
          <div className="space-y-2">
            <Button className="tap-target h-11 w-full rounded-xl text-base font-bold">
              Confirmar presença
            </Button>
            <Button disabled className="tap-target h-11 w-full rounded-xl text-base font-bold">
              Desabilitado
            </Button>
          </div>
        </Spec>
        <Spec
          name="Botão secundário"
          code="Button · bg-secondary"
          use="Ações de apoio, como “Criar encontro” e “Cancelar”."
        >
          <Button
            variant="ghost"
            className="h-11 rounded-xl bg-secondary px-4 font-bold text-secondary-foreground hover:bg-secondary/80"
          >
            Criar encontro
          </Button>
        </Spec>
        <Spec
          name="Botão de texto"
          code="Button · ghost"
          use="Ações discretas e reversíveis."
          rule="Sem fundo; cor suave que escurece ao tocar."
        >
          <Button
            variant="ghost"
            className="tap-target h-10 w-full rounded-xl text-sm font-bold text-muted-foreground hover:text-foreground"
          >
            Cancelar minha presença
          </Button>
        </Spec>
        <Spec
          name="Botão WhatsApp"
          code="Button · bg-accent"
          use="Única forma de contato com uma pessoa, dentro do perfil."
        >
          <Button className="tap-target h-12 w-full gap-2 rounded-xl bg-accent text-base font-bold text-accent-foreground hover:bg-accent/90">
            <MessageCircle className="h-5 w-5" /> Conversar no WhatsApp
          </Button>
        </Spec>
        <Spec
          name="Faixas de estado"
          code="StatusBanner"
          use="Substituem o botão quando não há ação disponível."
          rule="Confirmado vence lotado/encerrado; cancelado vence tudo."
        >
          <div className="space-y-2">
            <StatusBanner icon={CheckCircle2} tone="good">
              Presença confirmada
            </StatusBanner>
            <StatusBanner icon={Users}>Encontro lotado</StatusBanner>
            <StatusBanner icon={Hourglass}>Confirmações encerradas</StatusBanner>
            <StatusBanner icon={Ban} tone="bad">
              Encontro cancelado
            </StatusBanner>
          </div>
        </Spec>
      </Section>
      <Section
        id="movimento"
        title="Movimento e microinterações"
        intro="Animações curtas e suaves. Reutilize sempre estes padrões em situações parecidas."
      >
        <Spec
          name="Acordeom suave"
          code="Disclosure"
          use="Abrir e fechar seções (Confirmados, Orientações, Contatos)."
          rule="Seta gira 180°; conteúdo desliza em ~200ms; abrir uma seção não fecha as outras nem muda a posição da tela."
        >
          <Disclosure icon={Users} label="Confirmados · 5" className="border-t-0">
            <p className="text-sm text-muted-foreground">
              O conteúdo surge deslizando suavemente e empurra o restante para baixo, sem sobrepor.
            </p>
          </Disclosure>
        </Spec>
        <Spec
          name="De uma etapa para outra"
          code="StepsTrack"
          use="Formulários em etapas."
          rule="Cabeçalho, caminho e botões ficam parados; só o conteúdo desliza (350ms), para a frente e para trás. Uma linha fina mostra o andamento; os nomes das etapas ficam em uma lista, para ir direto à que se quer corrigir. A página nunca muda de altura nem volta ao topo."
        >
          <p className="text-sm text-muted-foreground">
            Veja em “Quero conhecer”, no Modo de teste.
          </p>
        </Spec>
        <Spec
          name="Confirmação inline"
          code="ConfirmedButton"
          use="Pedir confirmação de uma ação destrutiva no próprio card, como cancelar presença."
          rule="Sem caixa nem borda: surge abaixo com fade + leve deslize (200ms). Opção segura à esquerda (areia), destrutiva à direita (vermelho suave)."
        >
          {confirmed ? (
            <ConfirmedButton way="tap" onCancel={() => setConfirmed(false)} />
          ) : (
            <Button
              className="tap-target h-11 w-full rounded-xl text-base font-bold"
              onClick={() => setConfirmed(true)}
            >
              Confirmar presença
            </Button>
          )}
        </Spec>
      </Section>
    </>
  );
}
