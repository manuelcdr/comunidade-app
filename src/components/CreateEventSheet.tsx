import type { CommunityEvent } from "@/data/community";
import { EventFormSheet } from "@/components/EventFormSheet";

/** Creation shares the exact same form and draft lifecycle as editing. */
export function CreateEventSheet({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (event: CommunityEvent) => void;
}) {
  return open ? <EventFormSheet onClose={() => onOpenChange(false)} onSave={onCreate} /> : null;
}
