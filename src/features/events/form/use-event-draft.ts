import { useEffect, useMemo, useState } from "react";
import { toggleAudience, type EventDraft } from "@/domain/event-draft";
import { mainGroup } from "@/domain/events";
import { groupOrCommunity } from "@/domain/groups";
import { tiersOf } from "@/domain/money";
import { blankEvent } from "@/domain/new-event";
import { contactsOf } from "@/domain/people";
import { audienceOptions, permissionsFor } from "@/domain/permissions";
import { eventFromTemplate } from "@/domain/templates";
import { toDraft } from "@/domain/tier-draft";
import type {
  CommunityEvent,
  EventContact,
  EventControls,
  EventTemplate,
  GroupId,
} from "@/domain/types";
import { useApp, useRules } from "@/store/hooks";

const draftOf = (event: CommunityEvent): EventDraft => ({
  event: structuredClone(event),
  guidance: event.guidance.join("\n"),
  tiers: tiersOf(event).map(toDraft),
});

/**
 * Everything typed in the event form. While it starts from a blank event, the suggestions of the
 * group (what to keep track of, organizers) follow the main group until the person changes them.
 */
export function useEventDraft({
  start,
  followGroup,
  isTemplate,
}: {
  start: CommunityEvent | undefined;
  followGroup: boolean;
  isTemplate: boolean;
}) {
  const { groups, people, now } = useApp();
  const ctx = useRules();
  const [original] = useState(() => start ?? blankEvent(now));
  const [draft, setDraft] = useState(() => draftOf(original));
  const [baseline, setBaseline] = useState(draft);
  const [follows, setFollows] = useState({ controls: followGroup, contacts: followGroup });
  const [template, setTemplate] = useState<EventTemplate | null>(null);
  const [error, setError] = useState("");
  useEffect(() => setError(""), [draft]);

  const { event } = draft;
  const main = groupOrCommunity(groups, mainGroup(event));
  const allowed = useMemo(
    () =>
      isTemplate
        ? Object.values(ctx.groups)
            .filter((g) => !g.archived && permissionsFor(ctx, g.id).canSee)
            .map((g) => g.id)
        : audienceOptions(ctx),
    [ctx, isTemplate],
  );

  const patch = (changes: Partial<CommunityEvent>) =>
    setDraft((d) => ({ ...d, event: { ...d.event, ...changes } }));

  const setAudience = (audience: GroupId[]) => {
    const next = groupOrCommunity(groups, audience[0]);
    const changed = next.id !== main.id;
    patch({
      audience,
      ...(changed && follows.controls && { controls: { ...next.controls } }),
      ...(changed && follows.contacts && { contacts: contactsOf(people, next.responsibles) }),
    });
  };

  return {
    draft,
    event,
    main,
    error,
    setError,
    patch,
    dirty: JSON.stringify(draft) !== JSON.stringify(baseline),
    setGuidance: (guidance: string) => setDraft((d) => ({ ...d, guidance })),
    setTiers: (tiers: EventDraft["tiers"]) => setDraft((d) => ({ ...d, tiers })),
    setControls: (controls: EventControls) => {
      patch({ controls });
      setFollows((f) => ({ ...f, controls: false }));
    },
    setContacts: (contacts: EventContact[]) => {
      patch({ contacts });
      setFollows((f) => ({ ...f, contacts: false }));
    },
    /** Something still comes from the main group. */
    followsGroup: follows.controls || follows.contacts,
    contactsChanged: !follows.contacts,
    /** Organizers to go back to, and what to call them. */
    suggestion: template?.organizers.length
      ? { contacts: template.organizers, label: "Usar organizadores do modelo" }
      : {
          contacts: contactsOf(people, main.responsibles),
          label: `Usar responsáveis de ${main.name}`,
        },

    /** Groups to choose from. The ones already there that this person cannot choose are locked. */
    audienceChoices: [...allowed, ...original.audience.filter((id) => !allowed.includes(id))]
      .flatMap((id) => groups[id] ?? [])
      .map((group) => ({ group, locked: !allowed.includes(group.id) })),
    toggleAudience: (id: GroupId) => {
      const next = toggleAudience(event.audience, id, allowed);
      if (next) setAudience(next);
    },

    /** Replaces everything by the template, which becomes the new starting point. */
    applyTemplate: (t: EventTemplate) => {
      const next = eventFromTemplate(t, { ...original, date: event.date }, allowed);
      if (!next.contacts.length)
        next.contacts = contactsOf(people, groups[mainGroup(next)]?.responsibles ?? []);
      const filled = draftOf(next);
      setDraft(filled);
      setBaseline(filled);
      setTemplate(t);
      setFollows({ controls: false, contacts: !t.organizers.length });
    },
  };
}

export type EventDraftState = ReturnType<typeof useEventDraft>;
