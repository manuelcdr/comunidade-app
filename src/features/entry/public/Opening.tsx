import type { ReactNode } from "react";
import { CalendarHeart, MapPin, MessagesSquare } from "lucide-react";
import { openTalks, talkSeats, welcomeEvents } from "@/domain/entry";
import { countText } from "@/domain/text";
import type { EntryConfig, WelcomeConfig } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { whenLabel } from "@/features/entry/when";
import { useApp, useTalkWords, useWords } from "@/store/hooks";

const card = "mt-2 space-y-2 rounded-2xl border border-border/80 bg-card p-4 text-sm shadow-sm";

/** First page of a way in, with the dates taken from the agenda. */
export function Opening({
  config,
  welcome,
  notice,
  open,
  onStart,
}: {
  config: EntryConfig;
  welcome: WelcomeConfig | null;
  notice?: ReactNode;
  /** Everything that has to be chosen is available. */
  open: boolean;
  onStart: () => void;
}) {
  const data = useApp();
  const w = useWords();
  const t = useTalkWords();
  const event = welcome?.chooseEvent ? welcomeEvents(data, welcome, data.now)[0] : undefined;
  const talks = welcome?.talk && open ? openTalks(data, data.now, event).slice(0, 3) : [];
  return (
    <div className="flex min-h-0 flex-1 flex-col animate-in fade-in duration-300 motion-reduce:animate-none">
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-6 pt-5">
        {notice}
        <div>
          <h1 className="font-display text-3xl font-semibold leading-tight">{config.title}</h1>
          {config.intro && (
            <p className="mt-2 whitespace-pre-line text-base leading-relaxed">{config.intro}</p>
          )}
        </div>
        {event && (
          <section>
            <h2 className="font-display text-xl font-semibold leading-tight">
              Próxim{w.o} {w.one}
            </h2>
            <div className={card}>
              <p className="text-base font-extrabold leading-tight">{event.title}</p>
              <p className="flex gap-2">
                <CalendarHeart aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                {whenLabel(event.date)}
              </p>
              {event.location && (
                <p className="flex gap-2">
                  <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                  {event.location}
                </p>
              )}
            </div>
          </section>
        )}
        {talks.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-semibold leading-tight">
              Horários de {t.one}
            </h2>
            <ul className={card}>
              {talks.map((talk) => (
                <li key={talk.id} className="flex items-start gap-2">
                  <MessagesSquare aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="flex-1">{whenLabel(talk.date)}</span>
                  <span className="shrink-0 font-bold text-muted-foreground">
                    {countText(talkSeats(talk, data.requests), "vaga", "vagas")}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {!open && (
          <p role="status" className="rounded-2xl bg-secondary p-4 text-base font-semibold">
            {welcome?.closedText || "Ainda não temos a próxima data."}
          </p>
        )}
      </div>
      {open && (
        <div className="z-10 shrink-0 border-t border-border bg-background px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <Button
            type="button"
            className="h-12 w-full rounded-xl text-base font-bold"
            onClick={onStart}
          >
            {config.invite}
          </Button>
        </div>
      )}
    </div>
  );
}
