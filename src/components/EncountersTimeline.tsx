import { useMemo, useState } from "react";
import { CalendarPlus, LayoutTemplate } from "lucide-react";
import { toast } from "sonner";
import { AdminMenu } from "@/components/AdminMenu";
import { TemplatesSheet } from "@/components/TemplatesSheet";
import {
  copyEvent,
  copyTemplate,
  draftFromTemplate,
  eventFromTemplate,
  seedTemplates,
  templateFromEvent,
  type EventTemplate,
} from "@/lib/event-templates";
import { EventFormSheet } from "@/components/EventFormSheet";
import { spParts } from "@/lib/sp-date";
import { EventCard } from "@/components/EventCard";
import { member, presenceState, seedEvents, type CommunityEvent } from "@/data/community";

interface DayGroup {
  key: string;
  date: Date;
  events: CommunityEvent[];
}

function groupByDay(events: CommunityEvent[]): DayGroup[] {
  const sorted = [...events].sort((a, b) => a.date.getTime() - b.date.getTime());
  const groups: DayGroup[] = [];
  for (const event of sorted) {
    const key = spParts(event.date).date;
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.events.push(event);
    } else {
      groups.push({ key, date: event.date, events: [event] });
    }
  }
  return groups;
}

function dayLabel(date: Date) {
  const formatted = date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Sao_Paulo",
  });
  const concise = formatted.replace("-feira", "");
  return concise.charAt(0).toUpperCase() + concise.slice(1);
}

export function EncountersTimeline() {
  const [events, setEvents] = useState<CommunityEvent[]>(seedEvents);
  const [templates, setTemplates] = useState<EventTemplate[]>(seedTemplates);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  /** Create form: undefined = closed, null = from scratch, event = prefilled (copy/template). */
  const [creating, setCreating] = useState<CommunityEvent | null | undefined>(undefined);
  const [templateEditing, setTemplateEditing] = useState<{
    template?: EventTemplate;
    draft: CommunityEvent;
  } | null>(null);
  const blank = (): CommunityEvent => ({
    id: `encontro-${Date.now()}`,
    title: "",
    date: new Date(seedEvents[0]!.date),
    location: "",
    contribution: { kind: "gratuito" },
    groupId: "comunidade",
    status: "open",
    confirmedPeople: [],
    confirmationAccess: "list",
    canEdit: true,
    confirmationsOpen: true,
    contacts: [],
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const editingEvent = events.find((event) => event.id === editingId && event.canEdit);
  const handleSave = (updated: CommunityEvent) => {
    setEvents((current) =>
      current.map((event) => (event.id === updated.id && event.canEdit ? updated : event)),
    );
  };

  const days = useMemo(() => groupByDay(events), [events]);

  const handleConfirm = (id: string) =>
    setEvents((current) =>
      current.map((e) => {
        if (e.id !== id || presenceState(e) !== "open") return e;
        const confirmedPeople = e.confirmedPeople ?? [];
        return {
          ...e,
          confirmedPeople: confirmedPeople.some((person) => person.initials === member.initials)
            ? confirmedPeople
            : [
                ...confirmedPeople,
                { name: "Mariana Souza", initials: member.initials, phone: "(11) 98840-1256" },
              ],
        };
      }),
    );

  const handleCancel = (id: string) =>
    setEvents((current) =>
      current.map((e) =>
        e.id === id
          ? {
              ...e,
              confirmedPeople: (e.confirmedPeople ?? []).filter(
                (person) => person.initials !== member.initials,
              ),
            }
          : e,
      ),
    );

  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-xl px-4 pb-36 pt-4">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-semibold leading-tight">Próximos encontros</h1>
          {member.canCreateEvents && (
            <AdminMenu
              label="Opções da agenda"
              items={[
                { label: "Criar encontro", icon: CalendarPlus, onSelect: () => setCreating(null) },
                ...(member.canUseTemplates || member.canManageTemplates
                  ? [
                      {
                        label: "Ver modelos",
                        icon: LayoutTemplate,
                        onSelect: () => setTemplatesOpen(true),
                      },
                    ]
                  : []),
              ]}
            />
          )}
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Escolha os encontros que você quer frequentar e confirme sua presença.
        </p>

        {days.map((day) => {
          const label = dayLabel(day.date);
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
                    onConfirm={handleConfirm}
                    onCancel={handleCancel}
                    onEdit={(id) => setEditingId(id)}
                    onCopy={(id) => {
                      const e = events.find((x) => x.id === id);
                      if (e) setCreating(copyEvent(e));
                    }}
                    onSaveTemplate={
                      member.canManageTemplates
                        ? (id) => {
                            const e = events.find((x) => x.id === id);
                            if (e)
                              setTemplateEditing({
                                draft: draftFromTemplate(templateFromEvent(e)),
                              });
                          }
                        : undefined
                    }
                  />
                ))}
              </div>
            </section>
          );
        })}
      </main>

      {templatesOpen && (
        <TemplatesSheet
          templates={templates}
          onClose={() => setTemplatesOpen(false)}
          onUse={(t) => {
            setTemplatesOpen(false);
            setCreating(eventFromTemplate(t, blank()));
          }}
          onNew={() => setTemplateEditing({ draft: { ...blank(), id: `modelo-${Date.now()}` } })}
          onEdit={(t) => setTemplateEditing({ template: t, draft: draftFromTemplate(t) })}
          onCopy={(t) => {
            setTemplates((c) => [...c, copyTemplate(t)]);
            toast("Modelo copiado");
          }}
          onDelete={(id) => setTemplates((c) => c.filter((t) => t.id !== id))}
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
            const saved = templateFromEvent(draft, templateEditing.template?.id ?? draft.id);
            setTemplates((c) =>
              c.some((t) => t.id === saved.id)
                ? c.map((t) => (t.id === saved.id ? saved : t))
                : [...c, saved],
            );
            toast("Modelo salvo");
          }}
        />
      )}
      {creating !== undefined && member.canCreateEvents && (
        <EventFormSheet
          key={creating?.id ?? "novo"}
          initial={creating ?? undefined}
          templates={member.canUseTemplates ? templates : []}
          onClose={() => setCreating(undefined)}
          onSave={(event) => setEvents((current) => [...current, event])}
        />
      )}
      {editingEvent && (
        <EventFormSheet
          key={editingEvent.id}
          event={editingEvent}
          onClose={() => setEditingId(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
