import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CalendarPlus, CalendarX2, History, LayoutTemplate, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { agendaFor } from "@/domain/agenda";
import { audienceOptions, managesTemplates } from "@/domain/permissions";
import type { CommunityEvent } from "@/domain/types";
import { AdminMenu } from "@/components/AdminMenu";
import { Confirm } from "@/components/Confirm";
import { Button } from "@/components/ui/button";
import { CancelEventDialog } from "@/features/events/CancelEventDialog";
import { EventCard } from "@/features/events/card/EventCard";
import { eventMenu, type EventCommand } from "@/features/events/event-menu";
import { PlaceFrame } from "@/features/places/PlaceFrame";
import { usePlaces } from "@/features/places/use-places";
import { cn } from "@/lib/utils";
import { eventActions, presenceActions } from "@/store/actions/events";
import { useApp, useRules, useWords } from "@/store/hooks";
import { ui, useUi } from "@/store/ui-store";

/** What is open over the agenda. */
type Open = { view: "cancel" | "delete"; id: string };

/** The events this person may see and everything that is done with them. */
export function Agenda() {
  const { events } = useApp();
  const ctx = useRules();
  const w = useWords();
  const navigate = useNavigate();
  const { pastEvents: showPast } = useUi();
  const [open, setOpen] = useState<Open | null>(null);

  const { next, past } = useMemo(() => agendaFor(events, ctx), [events, ctx]);
  const days = showPast ? past : next;
  const canCreate = audienceOptions(ctx).length > 0;

  const inMenu = usePlaces().menu.includes("events");
  const gearOnTop = showPast || !inMenu;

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

  const menu = (
    <AdminMenu
      label="Opções da agenda"
      items={[
        canCreate && {
          label: `Criar ${w.one}`,
          icon: CalendarPlus,
          onSelect: () => void navigate({ to: "/encontros/novo" }),
        },
        (canCreate || managesTemplates(ctx)) && {
          label: "Ver modelos",
          icon: LayoutTemplate,
          onSelect: () => void navigate({ to: "/encontros/modelos" }),
        },
        ctx.mine.has("manage_community") && {
          label: "Configurar",
          icon: Settings2,
          onSelect: () => void navigate({ to: "/encontros/configurar" }),
        },
      ]}
    />
  );

  return (
    <PlaceFrame
      place="events"
      title={showPast ? `${w.Many} passad${w.o}s` : inMenu ? `Próxim${w.o}s ${w.many}` : w.Many}
      // The days speak for themselves.
      quiet={!showPast}
      action={gearOnTop && menu}
      back={
        showPast
          ? { label: `Voltar aos próximos ${w.many}`, onBack: () => switchView(false) }
          : undefined
      }
    >
      <div className={cn("px-4", inMenu ? !showPast && "pt-4" : "pb-8 pt-2")}>
        {days.length === 0 && (
          <>
            {!gearOnTop && <div className="flex justify-end">{menu}</div>}
            <EmptyAgenda past={showPast} />
          </>
        )}
        {days.map((day, index) => (
          <section
            key={day.key}
            className={index === 0 && !showPast ? "mt-0" : "mt-6 first-of-type:mt-4"}
            aria-label={day.label}
          >
            <div
              className={cn(
                "sticky z-10 -mx-4 flex items-center justify-between gap-3 bg-background/95 px-4 py-2 backdrop-blur",
                inMenu ? "top-0" : "top-16",
              )}
            >
              <h2 className="font-display text-xl font-semibold tracking-tight">{day.label}</h2>
              {/* Beside the first day, so the gear does not take a line of its own. */}
              {index === 0 && !gearOnTop && menu && <div className="-my-2">{menu}</div>}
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
        {!showPast && past.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => switchView(true)}
            className="mt-8 h-auto min-h-12 w-full whitespace-normal rounded-xl text-base font-bold text-muted-foreground hover:text-foreground"
          >
            <History aria-hidden className="h-5 w-5" />
            Ver {w.many} passad{w.o}s
          </Button>
        )}
      </div>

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
    </PlaceFrame>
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
