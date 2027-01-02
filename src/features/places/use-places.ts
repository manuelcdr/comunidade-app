import { useMemo } from "react";
import { placesFor } from "@/domain/places";
import { useApp, useRules } from "@/store/hooks";

/** What whoever is using the app finds in the bottom menu and in Comunidade. */
export function usePlaces() {
  const { settings } = useApp();
  const ctx = useRules();
  return useMemo(() => placesFor(settings, ctx), [settings, ctx]);
}
