import { useState } from "react";
import { toast } from "sonner";
import { isPast } from "@/domain/events";
import { blankEventFor, copyEvent } from "@/domain/new-event";
import { audienceOptions, eventPermissions } from "@/domain/permissions";
import { eventFromTemplate } from "@/domain/templates";
import { COMMUNITY } from "@/domain/types";
import { EventForm } from "@/features/events/form/EventForm";
import { PageGate } from "@/features/shell/InnerPage";
import { eventActions } from "@/store/actions/events";
import { useApp, useRules, useWords } from "@/store/hooks";
import { ui } from "@/store/ui-store";

interface NewEventProps {
  /** Event to copy. */
  copyOf?: string | undefined;
  /** Template to start from. */
  template?: string | undefined;
}

/** A new event: from scratch, or already filled by a copy or a template. */
export function NewEventPage(props: NewEventProps) {
  const w = useWords();
  const allowed = audienceOptions(useRules()).length > 0;
  return (
    <PageGate parent="/encontros" title={`Criar ${w.one}`} allowed={allowed}>
      <NewEvent {...props} />
    </PageGate>
  );
}

function NewEvent({ copyOf, template }: NewEventProps) {
  const { events, templates, groups, people, now } = useApp();
  const ctx = useRules();
  const w = useWords();
  const [start] = useState(() => {
    const source = events.find((e) => e.id === copyOf);
    if (source && eventPermissions(source, ctx).canEdit) return { initial: copyEvent(source, now) };
    // For everyone when allowed; otherwise for the first group the person takes care of.
    const audiences = audienceOptions(ctx);
    const blank = blankEventFor({ groups, people, now }, [
      audiences.includes(COMMUNITY) ? COMMUNITY : (audiences[0] ?? COMMUNITY),
    ]);
    const model = templates.find((t) => t.id === template);
    return model ? { initial: eventFromTemplate(model, blank, audiences) } : { blank };
  });
  return (
    <EventForm
      {...start}
      parent="/encontros"
      onSave={(event) => {
        eventActions.create(event);
        toast(`${w.One} criad${w.o}`);
        if (isPast(event, new Date())) ui.set({ pastEvents: true });
      }}
    />
  );
}
