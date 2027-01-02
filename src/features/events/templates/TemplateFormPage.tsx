import { useState } from "react";
import { toast } from "sonner";
import { blankEvent } from "@/domain/new-event";
import { eventPermissions, managesTemplates } from "@/domain/permissions";
import { draftFromTemplate, templateFromEvent } from "@/domain/templates";
import { EventForm } from "@/features/events/form/EventForm";
import { PageGate } from "@/features/shell/InnerPage";
import { templateActions } from "@/store/actions/events";
import { useApp, useRules } from "@/store/hooks";

const parent = "/encontros/modelos";

interface TemplateFormProps {
  /** Without it, a new template. */
  id?: string | undefined;
  /** Event the new template is made from. */
  fromEvent?: string | undefined;
}

/** A template, in the same form of the events. */
export function TemplateFormPage(props: TemplateFormProps) {
  const { templates } = useApp();
  const allowed =
    managesTemplates(useRules()) && (!props.id || templates.some((t) => t.id === props.id));
  return (
    <PageGate parent={parent} title="Modelo" allowed={allowed}>
      <TemplateForm {...props} />
    </PageGate>
  );
}

function TemplateForm({ id, fromEvent }: TemplateFormProps) {
  const { templates, events, now } = useApp();
  const ctx = useRules();
  const [draft] = useState(() => {
    const template = templates.find((t) => t.id === id);
    if (template) return draftFromTemplate(template, now);
    const source = events.find((e) => e.id === fromEvent);
    return source && eventPermissions(source, ctx).canEdit
      ? draftFromTemplate(templateFromEvent(source), now)
      : blankEvent(now);
  });
  return (
    <EventForm
      mode="template"
      {...(id ? { event: draft } : { initial: draft })}
      parent={parent}
      onSave={(changed) => {
        templateActions.save(templateFromEvent(changed, id ?? draft.id));
        toast("Modelo salvo");
      }}
    />
  );
}
