import { useState } from "react";
import { toast } from "sonner";
import { wayIn, wayOf } from "@/domain/entry-ways";
import type { EntryRequest } from "@/domain/types";
import { FormSheet } from "@/components/FormSheet";
import { ScheduleFields } from "@/features/entry/ScheduleFields";
import { requestActions } from "@/store/actions/entry";
import { useApp } from "@/store/hooks";

/** The team changes the dates of someone, after agreeing with them. */
export function RescheduleSheet({
  request,
  onClose,
}: {
  request: EntryRequest;
  onClose: () => void;
}) {
  const { settings, entrySetup } = useApp();
  const way = wayOf(entrySetup, request.way);
  const [initial] = useState({
    eventId: request.eventId,
    talkId: request.missedTalk ? undefined : request.talkId,
  });
  const [choice, setChoice] = useState(initial);
  return (
    <FormSheet
      eyebrow={request.name}
      title="Mudar as datas"
      description="Combine com a pessoa antes: o app ainda não envia avisos."
      dirty={choice.eventId !== initial.eventId || choice.talkId !== initial.talkId}
      submitLabel="Salvar"
      onClose={onClose}
      onSubmit={() => {
        requestActions.reschedule(request.id, choice);
        toast("Datas salvas");
        onClose();
      }}
    >
      {way && (
        <ScheduleFields
          way={wayIn(settings, way)}
          {...choice}
          onChange={(patch) => setChoice((c) => ({ ...c, ...patch }))}
        />
      )}
    </FormSheet>
  );
}
