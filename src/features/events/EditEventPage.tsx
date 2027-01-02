import { toast } from "sonner";
import { eventPermissions } from "@/domain/permissions";
import { EventForm } from "@/features/events/form/EventForm";
import { PageGate } from "@/features/shell/InnerPage";
import { eventActions } from "@/store/actions/events";
import { useApp, useRules, useWords } from "@/store/hooks";

export function EditEventPage({ id }: { id: string }) {
  const event = useApp().events.find((e) => e.id === id);
  const ctx = useRules();
  const w = useWords();
  return (
    <PageGate
      parent="/encontros"
      title={`Editar ${w.one}`}
      allowed={Boolean(event && eventPermissions(event, ctx).canEdit)}
    >
      {event && (
        <EventForm
          event={event}
          parent="/encontros"
          onSave={(changed) => {
            eventActions.saveForm(changed);
            toast("Alterações salvas");
          }}
        />
      )}
    </PageGate>
  );
}
