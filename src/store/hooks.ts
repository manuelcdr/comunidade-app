import { useMemo, useSyncExternalStore } from "react";
import type { RuleContext } from "@/domain/permissions";
import { wordsFor } from "@/domain/terms";
import { appStore } from "@/store/app-store";
import { contextOf } from "@/store/state";

export const useApp = () =>
  useSyncExternalStore(appStore.subscribe, appStore.get, appStore.getServer);

/** Situation of whoever is using the app, to ask the permissions of `domain/permissions.ts`. */
export function useRules(): RuleContext {
  const s = useApp();
  return useMemo(() => contextOf(s), [s]);
}

/** How this community says "encontro", with the right agreement. */
export const useWords = () => wordsFor(useApp().settings.term);
