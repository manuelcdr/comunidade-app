import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CalendarPlus, CalendarX2, History, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";
import { agendaFor } from "@/domain/agenda";
import { audienceOptions } from "@/domain/permissions";
import type { CommunityEvent } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { Confirm } from "@/components/Confirm";
import { LoadingCards } from "@/components/LoadingCards";
import { Button } from "@/components/ui/button";
import { CancelEventDialog } from "@/features/events/CancelEventDialog";
import { EventCard } from "@/features/events/card/EventCard";
import { eventMenu, type EventCommand } from "@/features/events/event-menu";
import { CompleteProfile } from "@/features/people/CompleteProfile";
import { eventActions, presenceActions } from "@/store/actions/events";
import { useApp, useRules, useWords } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

/** What is open over the agenda. */
type Open = { view: "cancel" | "delete"; id: string };

/** Main page: the events this person may see and everything that is done with them. */
export function Agenda() {
  const { events, ready } = useApp();
  const ctx = useRules();
  const w = useWords();
  const navigate = useNavigate();
  const { pastEvents: showPast } = useUi();
  const [open, setOpen] = useState<Open | null>(null);

  const { next, past } = useMemo(() => agendaFor(events, ctx), [events, ctx]);
  const days = showPast ? past : next;
  const canCreate = audienceOptions(ctx).length > 0;

  const close = () => setOpen(null);
  const switchView = (toPast: boolean) => {
    ui.set({ pastEvents: toPast });
    window.scrollTo({ top: 0 });
  };
  const run = (event: CommunityEvent, command: EventCommand) => {
    const params = { encontro: event.id };
    if (command === "edit") void navigate({ to: "/encontros/$encontro/editar", params });
    else if (command === "presence") void navigate({ to: "/encontros/$encontro/presenca", params });
    else if (command === "copy")
      void navigate({ to: "/encontros/novo", search: { copia: event.id } });
    else if (command === "template")
      void navigate({ to: "/encontros/modelos/novo", search: { encontro: event.id } });
    else if (command === "reactivate") {
      eventActions.reactivate(event.id);
      toast(`${w.One} de volta à agenda`);
    } else setOpen({ view: command, id: event.id });
  };

  // The event may disappear while something is open over it.
  const target = open ? events.find((e) => e.id === open.id) : undefined;

  const menu = ready && (
    <AdminMenu
      label="Opções da agenda"
      items={[
        canCreate && {
          label: `Criar ${w.one}`,
          icon: CalendarPlus,
          onSelect: () => void navigate({ to: "/encontros/novo" }),
        },
        (canCreate || ctx.mine.has("manage_templates")) && {
          label: "Ver modelos",
          icon: LayoutTemplate,
          onSelect: () => void navigate({ to: "/encontros/modelos" }),
        },
      ]}
    />
  );

  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
        {showPast ? (
          <div className="flex min-h-11 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Voltar aos próximos ${w.many}`}
                className="-ml-2 h-11 w-11 shrink-0 rounded-full"
                onClick={() => switchView(false)}
              >
                <ArrowLeft aria-hidden className="h-5 w-5" />
              </Button>
              <h1 className="font-display text-2xl font-semibold leading-tight">
                {w.Many} passad{w.o}s
              </h1>
            </div>
            {menu}
          </div>
        ) : (
          // The days speak for themselves; the title stays for screen readers.
          <h1 className="sr-only">
            Próxim{w.o}s {w.many}
          </h1>
        )}

        {ready && !showPast && <CompleteProfile />}
        {!ready && (
          <LoadingCards
            label="Carregando a agenda"
            count={2}
            className="mt-4 space-y-4"
            cardClassName="h-56"
          />
        )}
        {ready && days.length === 0 && (
          <>
            {!showPast && <div className="flex justify-end">{menu}</div>}
            <EmptyAgenda past={showPast} />
          </>
        )}
        {ready &&
          days.map((day, index) => (
            <section
              key={day.key}
              className={index === 0 && !showPast ? "mt-0" : "mt-6 first-of-type:mt-4"}
              aria-label={day.label}
            >
              <div className="sticky top-[69px] z-10 -mx-4 flex items-center justify-between gap-3 bg-background/95 px-4 py-2 backdrop-blur">
                <h2 className="font-display text-xl font-semibold tracking-tight">{day.label}</h2>
                {/* Beside the first day, so the gear does not take a line of its own. */}
                {index === 0 && !showPast && menu && <div className="-my-2">{menu}</div>}
              </div>
              <div className="mt-1.5 space-y-4">
                {day.events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    menu={eventMenu(event, ctx, w, (command) => run(event, command))}
                    onChange={(change) => presenceActions.change(event.id, change)}
                  />
                ))}
              </div>
            </section>
          ))}
        {ready && !showPast && past.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => switchView(true)}
            className="mt-8 h-12 w-full rounded-xl text-base font-bold text-muted-foreground hover:text-foreground"
          >
            <History aria-hidden className="h-5 w-5" />
            Ver {w.many} passad{w.o}s
          </Button>
        )}
      </main>

      {open?.view === "cancel" && target && (
        <CancelEventDialog
          event={target}
          onClose={close}
          onConfirm={(reason) => {
            eventActions.cancel(target.id, reason);
            close();
            toast(`${w.One} cancelad${w.o}`);
          }}
        />
      )}
      <Confirm
        open={open?.view === "delete" && Boolean(target)}
        title={`Excluir “${target?.title ?? ""}”?`}
        body={`Ninguém confirmou presença, então ${w.o} ${w.one} some da agenda. Não dá para desfazer.`}
        action="Excluir"
        danger
        onCancel={close}
        onConfirm={() => {
          if (target) eventActions.remove(target.id);
          close();
          toast(`${w.One} excluíd${w.o}`);
        }}
      />
    </div>
  );
}

function EmptyAgenda({ past }: { past: boolean }) {
  const w = useWords();
  return (
    <div className="mt-10 flex flex-col items-center gap-3 text-center">
      <CalendarX2 aria-hidden className="h-10 w-10 text-muted-foreground" />
      <p className="font-display text-xl font-semibold">
        {past ? `${w.nenhum} ${w.one} por aqui ainda` : "Nada marcado por enquanto"}
      </p>
      {!past && (
        <p className="max-w-xs text-sm text-muted-foreground">
          {w.O}s {w.many} dos seus grupos aparecem aqui. Veja os grupos em Comunidade.
        </p>
      )}
    </div>
  );
}
