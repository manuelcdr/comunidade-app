/**
 * The example community, used while there is no database. Invented people, telephones and links
 * only: this repository is public.
 */
import type { CommunityData } from "@/domain/types";
import { exampleEvents } from "@/example/events";
import { exampleGroups } from "@/example/groups";
import { examplePeople } from "@/example/people";
import { exampleSettings } from "@/example/settings";
import { exampleTemplates } from "@/example/templates";

/** Builds the whole example around `now`: dates are always relative to today. */
export function createExample(now: Date): CommunityData {
  const people = examplePeople(now);
  return {
    people,
    groups: exampleGroups(),
    events: exampleEvents(now, people),
    templates: exampleTemplates(people),
    settings: structuredClone(exampleSettings),
  };
}

const anyDay = new Date("2026-01-15T15:00:00Z");

/** Tells example events (which follow today) from the ones created by people (which never move). */
export const exampleEventIds = new Set(
  exampleEvents(anyDay, examplePeople(anyDay)).map((e) => e.id),
);
