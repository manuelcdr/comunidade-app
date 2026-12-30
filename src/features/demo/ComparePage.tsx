import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { blankEvent } from "@/domain/new-event";
import { COMMUNITY, type CommunityEvent } from "@/domain/types";
import type { CancelStyle } from "@/features/events/card/ConfirmedButton";
import { EventCard } from "@/features/events/card/EventCard";
import { BackHeader } from "@/components/BackHeader";
import { useApp } from "@/store/hooks";

const ways: { way: CancelStyle; title: string; how: string; good: string; bad: string }[] = [
  {
    way: "hold",
    title: "A · Segurar por 1 segundo",
    how: "Segure o botão verde até a barra encher.",
    good: "Quase impossível cancelar sem querer.",
    bad: "O gesto precisa ser descoberto, e é difícil para quem tem tremor nas mãos.",
  },
  {
    way: "tap",
    title: "B · Tocar e confirmar",
    how: "Toque no botão verde e responda à pergunta.",
    good: "Ninguém precisa aprender nada: a pergunta explica o que vai acontecer.",
    bad: "São dois toques, e o cartão cresce um pouco para mostrar a pergunta.",
  },
];

const sample = (id: string, viewer: string, now: Date): CommunityEvent =>
  blankEvent(now, {
    id,
    title: "Almoço da Comunidade",
    location: "Quadra coberta",
    audience: [COMMUNITY],
    symbol: { kind: "icon", name: "fork-knife" },
    confirmations: [...new Set([viewer, "lucia", "sergio", "bia"])].map((personId) => ({
      personId,
      guests: [],
    })),
    guidance: ["Cada família leva seu refrigerante ou suco."],
  });

/** Prototype kept to compare the two ways of canceling a presence. Changes nothing in the agenda. */
export function ComparePage() {
  const { ready } = useApp();
  return (
    <div className="min-h-screen">
      <BackHeader wide>
        <h1 className="font-display text-lg font-semibold leading-tight">
          Dois jeitos de cancelar presença
        </h1>
      </BackHeader>
      <main className="mx-auto w-full max-w-4xl px-4 pb-24 pt-4">
        <p className="max-w-xl text-sm text-muted-foreground">
          A agenda usa o jeito B. O outro continua aqui só para comparar: os dois cartões funcionam
          de verdade, sem mudar nada na agenda.
        </p>
        {ready && <Samples />}
      </main>
    </div>
  );
}

function Samples() {
  const { viewer } = useApp();
  const build = () => {
    const now = new Date();
    return {
      hold: sample("comparar-a", viewer, now),
      tap: sample("comparar-b", viewer, now),
    };
  };
  const [events, setEvents] = useState(build);
  // A new person starts with both cards confirmed again.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setEvents(build()), [viewer]);
  return (
    <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-6">
      {ways.map(({ way, title, how, good, bad }) => {
        return (
          <section key={way} aria-labelledby={`way-${way}`} className="space-y-3">
            <div>
              <h2 id={`way-${way}`} className="font-display text-xl font-semibold">
                {title}
              </h2>
              <p className="text-sm text-foreground/80">{how}</p>
            </div>
            <EventCard
              event={events[way]}
              cancelStyle={way}
              onChange={(change) =>
                setEvents((current) => ({ ...current, [way]: change(current[way], new Date()) }))
              }
            />
            <dl className="space-y-1 text-sm">
              <div>
                <dt className="inline font-bold">A favor: </dt>
                <dd className="inline text-muted-foreground">{good}</dd>
              </div>
              <div>
                <dt className="inline font-bold">Contra: </dt>
                <dd className="inline text-muted-foreground">{bad}</dd>
              </div>
            </dl>
            {way === "tap" && (
              <p className="flex h-11 items-center justify-center gap-2 rounded-xl bg-secondary text-sm font-bold text-secondary-foreground">
                <Check aria-hidden className="h-4 w-4" strokeWidth={3} />
                Em uso na agenda
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
