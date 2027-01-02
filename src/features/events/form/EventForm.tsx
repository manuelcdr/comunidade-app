import { useState } from "react";
import { readEventDraft, type EventFormTab } from "@/domain/event-draft";
import type { CommunityEvent } from "@/domain/types";
import { Tabs } from "@/components/Tabs";
import { GuidanceTab } from "@/features/events/form/GuidanceTab";
import { MainTab } from "@/features/events/form/MainTab";
import { ParticipationTab } from "@/features/events/form/ParticipationTab";
import { StartStep } from "@/features/events/form/StartStep";
import { useEventDraft, type EventDraftState } from "@/features/events/form/use-event-draft";
import { PeoplePicker } from "@/features/people/PeoplePicker";
import { FormPage } from "@/features/shell/FormPage";
import { useGoBack } from "@/features/shell/use-go-back";
import { useApp, useWords } from "@/store/hooks";

/** What every tab of the form receives. */
export interface EventTabProps {
  form: EventDraftState;
  isTemplate: boolean;
}

/** Shared form for events and templates, with a private draft and one save. */
export function EventForm({
  parent,
  event,
  initial,
  blank,
  mode = "event",
  onSave,
}: {
  /** Page above this one. */
  parent: string;
  /** Existing event or template being edited. */
  event?: CommunityEvent | undefined;
  /** New one that already has content (copy or template). */
  initial?: CommunityEvent | undefined;
  /** New one from scratch, prefilled with the settings of its group. Offers the templates first. */
  blank?: CommunityEvent | undefined;
  mode?: "event" | "template";
  /** Keeps it; the page then closes by itself. */
  onSave: (event: CommunityEvent) => void;
}) {
  const isTemplate = mode === "template";
  const { templates } = useApp();
  const w = useWords();
  const goBack = useGoBack(parent);
  const form = useEventDraft({
    start: event ?? initial ?? blank,
    followGroup: Boolean(blank),
    isTemplate,
  });
  const [starting, setStarting] = useState(Boolean(blank) && templates.length > 0);
  const [tab, setTab] = useState<EventFormTab>("encontro");
  const [picking, setPicking] = useState(false);
  const props: EventTabProps = { form, isTemplate };
  /** Hidden tabs stay mounted, to keep dates that are still being typed. */
  const shown = (key: EventFormTab) => (tab === key ? "space-y-5" : "hidden");

  return (
    <FormPage
      parent={parent}
      title={
        isTemplate
          ? event
            ? "Editar modelo"
            : "Novo modelo"
          : event
            ? `Editar ${w.one}`
            : `Criar ${w.one}`
      }
      dirty={form.dirty}
      // Always enabled: what is missing may be in another tab, so saving explains it.
      fresh
      submitLabel={isTemplate ? "Salvar modelo" : event ? "Salvar alterações" : `Criar ${w.one}`}
      error={form.error}
      onSubmit={() => {
        const result = readEventDraft(form.draft, isTemplate);
        if ("error" in result) {
          setTab(result.where);
          return form.setError(result.error);
        }
        onSave(result.event);
        goBack({ saved: true });
      }}
      intro={
        starting && (
          <StartStep
            onBlank={() => setStarting(false)}
            onTemplate={(template) => {
              form.applyTemplate(template);
              setStarting(false);
            }}
          />
        )
      }
      inner={
        picking && (
          <PeoplePicker
            title="Selecionar organizadores"
            selected={form.event.contacts}
            onChange={form.setContacts}
            onDone={() => setPicking(false)}
          />
        )
      }
      tab={tab}
      top={
        <Tabs
          label={`Seções d${w.o} ${w.one}`}
          tabs={[
            ["encontro", `${w.O} ${w.one}`],
            ["participacao", "Participação"],
            ["orientacoes", "Orientações"],
          ]}
          value={tab}
          onChange={setTab}
        />
      }
    >
      <div className={shown("encontro")}>
        <MainTab {...props} />
      </div>
      <div className={shown("participacao")}>
        <ParticipationTab {...props} />
      </div>
      <div className={shown("orientacoes")}>
        <GuidanceTab {...props} onPickOrganizers={() => setPicking(true)} />
      </div>
    </FormPage>
  );
}
