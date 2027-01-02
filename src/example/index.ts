/**
 * The example community, used while there is no database. Invented people, telephones and links
 * only: this repository is public.
 */
import type { CommunityData } from "@/domain/types";
import { exampleEntries } from "@/example/entries";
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
    groups: exampleGroups(now),
    events: exampleEvents(now, people),
    templates: exampleTemplates(people),
    settings: structuredClone(exampleSettings),
    ...exampleEntries(now),
  };
}

const anyDay = new Date("2026-01-15T15:00:00Z");

const { talks, requests } = exampleEntries(anyDay);

/** Tells what is of the example (and follows today) from what people created (and never moves). */
export const exampleIds = new Set(
  [...exampleEvents(anyDay, examplePeople(anyDay)), ...talks, ...requests].map((x) => x.id),
);
