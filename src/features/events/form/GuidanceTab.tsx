import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { EventTabProps } from "@/features/events/form/EventFormSheet";
import { OrganizerSelector } from "@/features/events/form/OrganizerSelector";

/** What people need to know and who they may talk to. */
export function GuidanceTab({
  form,
  onPickOrganizers,
}: EventTabProps & { onPickOrganizers: () => void }) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="event-guidance">Orientações</Label>
        <Textarea
          id="event-guidance"
          rows={4}
          maxLength={1000}
          value={form.draft.guidance}
          onChange={(e) => form.setGuidance(e.target.value)}
          className="rounded-xl bg-card"
        />
      </div>
      <OrganizerSelector
        selected={form.event.contacts}
        defaults={form.suggestion.contacts}
        personalized={form.contactsChanged}
        suggestionLabel={form.suggestion.label}
        onOpenPicker={onPickOrganizers}
        onChange={form.setContacts}
      />
    </>
  );
}
