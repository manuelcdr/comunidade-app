import { Link } from "@tanstack/react-router";
import type { CommunityEvent } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { Section, Spec } from "@/features/design-system/Spec";
import { EventCard } from "@/features/events/card/EventCard";
import { presenceActions } from "@/store/actions/events";
import { useApp } from "@/store/hooks";

/** The card of the agenda, with example events. */
export function CardsSection() {
  const { events, ready } = useApp();
  const sample = (fits: (event: CommunityEvent) => boolean) => {
    const event = ready && events.find(fits);
    return (
      event && (
        <EventCard event={event} onChange={(change) => presenceActions.change(event.id, change)} />
      )
    );
  };
  return (
    <Section id="cards" title="Cards" intro="Componentes reais da timeline, com dados fictícios.">
      <Spec
        name="Card de encontro com capa"
        code="EventCard · cover"
        use="Encontros com imagem: capa na largura total, altura pela proporção da imagem."
      />
      {sample((e) => Boolean(e.cover))}
      <Spec
        name="Card de encontro compacto"
        code="EventCard"
        use="Encontros sem capa não reservam espaço para imagem."
      />
      {sample((e) => !e.cover && e.capacity !== undefined)}
      <Spec
        name="Cancelar presença"
        code="ConfirmedButton"
        use="Tocar em “Presença confirmada” abre a pergunta no próprio card: manter ou cancelar."
        rule="Nada é cancelado no primeiro toque, e depois ainda dá para desfazer. O jeito de segurar o botão ficou só na comparação."
      >
        <Button
          asChild
          variant="ghost"
          className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
        >
          <Link to="/comparar">Abrir comparação</Link>
        </Button>
      </Spec>
    </Section>
  );
}
