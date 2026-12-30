import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Ban,
  BookmarkPlus,
  CalendarPlus,
  CalendarX2,
  Copy,
  History,
  LayoutTemplate,
  Pencil,
  RotateCcw,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { COMMUNITY, type CommunityEvent, type GroupId } from "@/data/community";
import { AdminMenu, type AdminMenuItem } from "@/components/AdminMenu";
import { CancelEventDialog } from "@/components/CancelEventDialog";
import { EventCard } from "@/components/EventCard";
import { EventFormSheet } from "@/components/EventFormSheet";
import { PresenceSheet } from "@/components/PresenceSheet";
import { Confirm } from "@/components/sheet-parts";
import { TemplatesSheet } from "@/components/TemplatesSheet";
import { Button } from "@/components/ui/button";
import { appStore, useApp, useRules, useWords } from "@/lib/app-store";
import { audienceOptions, canDelete, eventPermissions, isPast } from "@/lib/event-rules";
import {
  blankEvent,
  copyEvent,
  copyTemplate,
  draftFromTemplate,
  eventFromTemplate,
  templateFromEvent,
  type EventTemplate,
} from "@/lib/event-templates";
import { contactsOf } from "@/lib/people";
import { spParts } from "@/lib/sp-date";

interface DayGroup {
  key: string;
  date: Date;
  events: CommunityEvent[];
}

function groupByDay(sorted: CommunityEvent[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const event of sorted) {
    const key = spParts(event.date).date;
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.events.push(event);
    else groups.push({ key, date: event.date, events: [event] });
  }
  return groups;
}

function dayLabel(date: Date, now: Date) {
  const days = Math.round(
    (Date.parse(spParts(date).date) - Date.parse(spParts(now).date)) / 86_400_000,
  );
  const otherYear = spParts(date).date.slice(0, 4) !== spParts(now).date.slice(0, 4);
  const formatted = date
    .toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      ...(otherYear && days < 0 && { year: "numeric" }),
      timeZone: "America/Sao_Paulo",
    })
    .replace("-feira", "");
  const near = days === 0 ? "Hoje, " : days === 1 ? "Amanhã, " : "";
  return near + (near ? formatted : formatted.charAt(0).toUpperCase() + formatted.slice(1));
}

function LoadingCards() {
  return (
    <div role="status" aria-label="Carregando a agenda" className="mt-6 space-y-4">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="h-56 animate-pulse rounded-2xl border border-border/80 bg-card motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}

export function EncountersTimeline() {
  const app = useApp();
  const ctx = useRules();
  const w = useWords();
  const { events, templates, groups, people, now, ready } = app;

  const [showPast, setShowPast] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  /** Create form: undefined = closed, null = from scratch, event = prefilled (copy/template). */
  const [creating, setCreating] = useState<CommunityEvent | null | undefined>(undefined);
  const [templateEditing, setTemplateEditing] = useState<{
    template?: EventTemplate;
    draft: CommunityEvent;
  } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [presence, setPresence] = useState<string | null>(null);
  const [canceling, setCanceling] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const find = (id: string | null) => events.find((e) => e.id === id);
  const options = useMemo(() => audienceOptions(ctx), [ctx]);
  const canCreate = options.length > 0;
  const managesTemplates = ctx.mine.has("manage_templates");

  /** Everything new starts from the settings and responsibles of the group it is for. */
  const blankFor = (audience: GroupId[]) => {
    const main = groups[audience[0] ?? COMMUNITY] ?? groups[COMMUNITY]!;
    return blankEvent(now, {
      audience,
      controls: { ...main.controls },
      contacts: contactsOf(people, main.responsibles),
    });
  };
  const firstAudience = () => [options.includes(COMMUNITY) ? COMMUNITY : (options[0] ?? COMMUNITY)];

  const { days, pastCount } = useMemo(() => {
    const visible = events.filter((e) => eventPermissions(e, ctx).visible);
    const past = visible.filter((e) => isPast(e, now));
    const list = showPast
      ? past.sort((a, b) => b.date.getTime() - a.date.getTime())
      : visible.filter((e) => !isPast(e, now)).sort((a, b) => a.date.getTime() - b.date.getTime());
    return { days: groupByDay(list), pastCount: past.length };
  }, [events, ctx, now, showPast]);

  const switchView = (past: boolean) => {
    setShowPast(past);
    window.scrollTo({ top: 0 });
  };

  const menuFor = (event: CommunityEvent): AdminMenuItem[] => {
    const p = eventPermissions(event, ctx);
    const past = isPast(event, now);
    const canceled = event.status === "canceled";
    return [
      ...(p.canEdit
        ? [
            {
              label: `Editar ${w.one}`,
              icon: Pencil,
              onSelect: () => setEditing(event.id),
            },
          ]
        : []),
      ...(p.manages && !canceled
        ? [
            {
              label: "Gerenciar presença",
              icon: UserCheck,
              onSelect: () => setPresence(event.id),
            },
          ]
        : []),
      ...(p.canEdit
        ? [
            {
              label: `Copiar ${w.one}`,
              icon: Copy,
              onSelect: () => setCreating(copyEvent(event, now)),
            },
          ]
        : []),
      ...(p.canEdit && managesTemplates
        ? [
            {
              label: "Salvar como modelo",
              icon: BookmarkPlus,
              onSelect: () =>
                setTemplateEditing({ draft: draftFromTemplate(templateFromEvent(event), now) }),
            },
          ]
        : []),
      ...(p.canEdit && !past
        ? canceled
          ? [
              {
                label: `Reativar ${w.one}`,
                icon: RotateCcw,
                onSelect: () => {
                  appStore.changeEvent(event.id, (e) => ({
                    ...e,
                    status: "active",
                    cancelReason: undefined,
                  }));
                  toast(`${w.One} de volta à agenda`);
                },
              },
            ]
          : [
              {
                label: `Cancelar ${w.one}`,
                icon: Ban,
                danger: true,
                onSelect: () => setCanceling(event.id),
              },
            ]
        : []),
      ...(p.canEdit && canDelete(event)
        ? [
            {
              label: `Excluir ${w.one}`,
              icon: Trash2,
              danger: true,
              onSelect: () => setDeleting(event.id),
            },
          ]
        : []),
    ];
  };

  const editingEvent = find(editing);
  const presenceEvent = find(presence);
  const cancelingEvent = find(canceling);
  const deletingEvent = find(deleting);

  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
        <div className="flex min-h-11 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1">
            {showPast && (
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
            )}
            <h1 className="font-display text-2xl font-semibold leading-tight">
              {showPast ? `${w.Many} passad${w.o}s` : `Próxim${w.o}s ${w.many}`}
            </h1>
          </div>
          {ready && (canCreate || managesTemplates) && (
            <AdminMenu
              label="Opções da agenda"
              items={[
                ...(canCreate
                  ? [
                      {
                        label: `Criar ${w.one}`,
                        icon: CalendarPlus,
                        onSelect: () => setCreating(null),
                      },
                    ]
                  : []),
                {
                  label: "Ver modelos",
                  icon: LayoutTemplate,
                  onSelect: () => setTemplatesOpen(true),
                },
              ]}
            />
          )}
        </div>
        {!showPast && (
          <p className="mt-1 text-sm text-muted-foreground">
            Escolha {w.o}s {w.many} que você quer frequentar e confirme sua presença.
          </p>
        )}

        {!ready && <LoadingCards />}
        {ready && days.length === 0 && (
          <div className="mt-10 flex flex-col items-center gap-3 text-center">
            <CalendarX2 aria-hidden className="h-10 w-10 text-muted-foreground" />
            <p className="font-display text-xl font-semibold">
              {showPast ? `${w.nenhum} ${w.one} por aqui ainda` : "Nada marcado por enquanto"}
            </p>
            {!showPast && (
              <p className="max-w-xs text-sm text-muted-foreground">
                {w.O}s {w.many} dos seus grupos aparecem aqui. Veja os grupos em Comunidade.
              </p>
            )}
          </div>
        )}
        {ready &&
          days.map((day) => {
            const label = dayLabel(day.date, now);
            return (
              <section key={day.key} className="mt-6 first-of-type:mt-4" aria-label={label}>
                <div className="sticky top-[69px] z-10 -mx-4 bg-background/95 px-4 py-2 backdrop-blur">
                  <h2 className="font-display text-xl font-semibold tracking-tight">{label}</h2>
                </div>
                <div className="mt-1.5 space-y-4">
                  {day.events.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      menu={menuFor(event)}
                      onChange={(change) => appStore.changeEvent(event.id, change)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        {ready && !showPast && pastCount > 0 && (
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

      {templatesOpen && (
        <TemplatesSheet
          templates={templates}
          canUse={canCreate}
          canManage={managesTemplates}
          onClose={() => setTemplatesOpen(false)}
          onUse={(t) => {
            setTemplatesOpen(false);
            setCreating(eventFromTemplate(t, blankFor(firstAudience()), options));
          }}
          onNew={() => setTemplateEditing({ draft: blankEvent(now) })}
          onEdit={(t) => setTemplateEditing({ template: t, draft: draftFromTemplate(t, now) })}
          onCopy={(t) => {
            appStore.saveTemplate(copyTemplate(t));
            toast("Modelo copiado");
          }}
          onDelete={(id) => {
            appStore.deleteTemplate(id);
            toast("Modelo excluído");
          }}
        />
      )}
      {templateEditing && (
        <EventFormSheet
          mode="template"
          key={templateEditing.draft.id}
          event={templateEditing.template ? templateEditing.draft : undefined}
          initial={templateEditing.template ? undefined : templateEditing.draft}
          onClose={() => setTemplateEditing(null)}
          onSave={(draft) => {
            appStore.saveTemplate(
              templateFromEvent(draft, templateEditing.template?.id ?? draft.id),
            );
            toast("Modelo salvo");
          }}
        />
      )}
      {creating !== undefined && canCreate && (
        <EventFormSheet
          key={creating?.id ?? "novo"}
          initial={creating ?? undefined}
          blank={creating ? undefined : blankFor(firstAudience())}
          templates={templates}
          onClose={() => setCreating(undefined)}
          onSave={(event) => {
            appStore.saveEvent(event);
            toast(`${w.One} criad${w.o}`);
            if (isPast(event, new Date())) switchView(true);
          }}
        />
      )}
      {editingEvent && (
        <EventFormSheet
          key={editingEvent.id}
          event={editingEvent}
          onClose={() => setEditing(null)}
          onSave={(draft) => {
            // Presence may have changed while the form was open: the form never overwrites it.
            appStore.changeEvent(draft.id, (e) => ({
              ...draft,
              confirmations: e.confirmations,
              log: e.log,
              status: e.status,
              cancelReason: e.cancelReason,
            }));
            toast("Alterações salvas");
          }}
        />
      )}
      {presenceEvent && <PresenceSheet event={presenceEvent} onClose={() => setPresence(null)} />}
      {cancelingEvent && (
        <CancelEventDialog
          event={cancelingEvent}
          onClose={() => setCanceling(null)}
          onConfirm={(reason) => {
            appStore.changeEvent(cancelingEvent.id, (e) => ({
              ...e,
              status: "canceled",
              cancelReason: reason || undefined,
            }));
            setCanceling(null);
            toast(`${w.One} cancelad${w.o}`);
          }}
        />
      )}
      <Confirm
        open={Boolean(deletingEvent)}
        title={`Excluir “${deletingEvent?.title ?? ""}”?`}
        body={`Ninguém confirmou presença, então ${w.o} ${w.one} some da agenda. Não dá para desfazer.`}
        action="Excluir"
        danger
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deletingEvent) appStore.deleteEvent(deletingEvent.id);
          setDeleting(null);
          toast(`${w.One} excluíd${w.o}`);
        }}
      />
    </div>
  );
}
