import { openTalks, talkSeats, welcomeEvents } from "@/domain/entry";
import { countText } from "@/domain/text";
import type { WelcomeConfig } from "@/domain/types";
import { OptionCard } from "@/components/OptionCard";
import { whenLabel } from "@/features/entry/when";
import { useApp, useTalkWords, useWords } from "@/store/hooks";

interface Choice {
  eventId?: string | undefined;
  talkId?: string | undefined;
}

/** First event and, among the talks before it, the one that suits the person. */
export function ScheduleFields({
  config,
  eventId,
  talkId,
  onChange,
}: Choice & {
  config: WelcomeConfig;
  onChange: (choice: Choice) => void;
}) {
  const data = useApp();
  const w = useWords();
  const t = useTalkWords();
  const events = welcomeEvents(data, config, data.now);
  const event = events.find((e) => e.id === eventId);
  const talks = openTalks(data, data.now, event);
  const waitsEvent = config.chooseEvent && !event;
  return (
    <>
      {config.chooseEvent && (
        <section>
          <h2 className="font-display text-xl font-semibold leading-tight">{w.One}</h2>
          <div role="radiogroup" aria-label={w.One} className="mt-2 space-y-2">
            {events.map((e) => (
              <OptionCard
                key={e.id}
                on={e.id === event?.id}
                title={whenLabel(e.date)}
                help={[e.title, e.location].filter(Boolean).join(" · ")}
                onSelect={() =>
                  onChange({
                    eventId: e.id,
                    // A talk that would come after the new date no longer serves.
                    talkId: openTalks(data, data.now, e).some((x) => x.id === talkId)
                      ? talkId
                      : undefined,
                  })
                }
              />
            ))}
            {!events.length && (
              <p className="text-sm text-muted-foreground">Nenhuma data disponível agora.</p>
            )}
          </div>
        </section>
      )}
      {config.talk && (
        <section>
          <h2 className="font-display text-xl font-semibold leading-tight">{t.One}</h2>
          {config.talkInfo && (
            <p className="mt-0.5 text-sm text-muted-foreground">{config.talkInfo}</p>
          )}
          {waitsEvent ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Escolha primeiro {w.o} {w.one}, para ver os horários antes del
              {w.o === "a" ? "a" : "e"}.
            </p>
          ) : (
            <div role="radiogroup" aria-label={t.One} className="mt-2 space-y-2">
              {talks.map((talk) => (
                <OptionCard
                  key={talk.id}
                  on={talk.id === talkId}
                  title={whenLabel(talk.date)}
                  help={`${countText(talkSeats(talk, data.requests), "vaga", "vagas")} · ${talk.place}`}
                  onSelect={() => onChange({ talkId: talk.id })}
                />
              ))}
              {!talks.length && (
                <p className="text-sm text-muted-foreground">Nenhum horário disponível agora.</p>
              )}
            </div>
          )}
        </section>
      )}
    </>
  );
}
