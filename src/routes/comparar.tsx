import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { COMMUNITY, type CommunityEvent } from "@/data/community";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/button";
import { appStore, useApp, type CancelStyle } from "@/lib/app-store";
import { blankEvent } from "@/lib/event-templates";

export const Route = createFileRoute("/comparar")({
  head: () => ({
    meta: [
      { title: "Comparar: cancelar presença" },
      { name: "description", content: "Dois jeitos de cancelar a presença, lado a lado." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ComparePage,
});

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

function ComparePage() {
  const { ready } = useApp();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <Button asChild variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-full">
            <Link to="/" aria-label="Voltar para a agenda">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="font-display text-lg font-semibold leading-tight">
            Qual jeito de cancelar é melhor?
          </h1>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl px-4 pb-24 pt-4">
        <p className="max-w-xl text-sm text-muted-foreground">
          Os dois cartões funcionam de verdade. Cancele e confirme de novo quantas vezes quiser. Se
          puder, peça para outra pessoa tentar cancelar em cada um sem explicar nada.
        </p>
        {ready && <Samples />}
      </main>
    </div>
  );
}

function Samples() {
  const { viewer, cancelStyle } = useApp();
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
        const chosen = cancelStyle === way;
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
            <Button
              type="button"
              variant="ghost"
              aria-pressed={chosen}
              className="h-11 w-full rounded-xl bg-secondary font-bold text-secondary-foreground hover:bg-secondary/80"
              onClick={() => {
                appStore.set(() => ({ cancelStyle: way }));
                toast("A agenda agora usa este jeito");
              }}
            >
              {chosen && <Check aria-hidden className="h-4 w-4" strokeWidth={3} />}
              {chosen ? "Em uso na agenda" : "Usar este na agenda"}
            </Button>
          </section>
        );
      })}
    </div>
  );
}
