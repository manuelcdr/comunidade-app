import { useEffect, useRef } from "react";
import { CalendarPlus, Check } from "lucide-react";
import { findPerson, hasWhatsapp } from "@/domain/people";
import type { EntryConfig, EntryRequest } from "@/domain/types";
import { Button } from "@/components/ui/button";
import { SeeAsTeam } from "@/features/demo/TestNotice";
import { whenLabel } from "@/features/entry/when";
import { ContactButton } from "@/features/people/ContactButton";
import { PersonAvatar } from "@/features/people/PersonAvatar";
import { saveToCalendar, type CalendarItem } from "@/lib/calendar";
import { useApp, useTalkWords, useWords } from "@/store/hooks";

/** What was agreed, with whom, and what to do until then. */
export function SentMessage({ request, config }: { request: EntryRequest; config: EntryConfig }) {
  const { events, talks, people, settings } = useApp();
  const w = useWords();
  const t = useTalkWords();
  const title = useRef<HTMLHeadingElement>(null);
  const talk = talks.find((x) => x.id === request.talkId);
  const event = events.find((e) => e.id === request.eventId);
  const leader = findPerson(people, talk?.leaderId);
  const items: (CalendarItem & { label: string })[] = [
    ...(talk
      ? [
          {
            id: talk.id,
            label: t.One,
            title: `${t.One} · ${settings.name}`,
            date: talk.date,
            place: talk.place,
          },
        ]
      : []),
    ...(event
      ? [
          {
            id: event.id,
            label: w.One,
            title: `${event.title} · ${settings.name}`,
            date: event.date,
            place: event.location,
          },
        ]
      : []),
  ];
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-10 pt-8 animate-in fade-in duration-300 motion-reduce:animate-none">
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-foreground">
          <Check aria-hidden className="h-7 w-7" strokeWidth={3} />
        </span>
        <h1
          ref={title}
          tabIndex={-1}
          className="mt-3 font-display text-3xl font-semibold leading-tight outline-none"
        >
          {talk ? `${t.One} marcad${t.o}` : "Pedido enviado"}
        </h1>
        <p className="mt-1 text-base">Que bom ter você por aqui, {request.name.split(" ")[0]}!</p>
      </div>
      {items.length > 0 && (
        <dl className="space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          {items.map((item) => (
            <div key={item.id}>
              <dt className="text-sm font-bold text-muted-foreground">{item.label}</dt>
              <dd className="text-base font-bold">{whenLabel(item.date)}</dd>
              {item.place && <dd className="text-sm">{item.place}</dd>}
            </div>
          ))}
        </dl>
      )}
      {leader && (
        <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <PersonAvatar person={leader} />
            <div>
              <p className="text-sm text-muted-foreground">Quem vai receber você</p>
              <p className="text-base font-bold leading-tight">{leader.name}</p>
            </div>
          </div>
          <ContactButton phone={leader.phone} whatsapp={hasWhatsapp(leader)} />
        </div>
      )}
      {items.length > 0 && (
        <Button
          type="button"
          variant="secondary"
          className="h-12 w-full rounded-xl text-base font-bold"
          onClick={() => saveToCalendar(items)}
        >
          <CalendarPlus aria-hidden className="h-5 w-5" />
          Salvar na minha agenda
        </Button>
      )}
      {config.farewell && (
        <p className="whitespace-pre-line text-base leading-relaxed">{config.farewell}</p>
      )}
      <SeeAsTeam kind={request.kind} leaderId={talk?.leaderId} />
    </div>
  );
}
