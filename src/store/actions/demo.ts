/** Only while there is no login and no database. */
import { appStore } from "@/store/app-store";
import { freshState } from "@/store/state";

export const demoActions = {
  viewAs: (person: string) => appStore.set(() => ({ viewer: person })),
  /** Erases what was done in this browser, keeping whoever is in use. */
  restart: () => appStore.set((s, now) => ({ ...freshState(now), viewer: s.viewer })),
};
