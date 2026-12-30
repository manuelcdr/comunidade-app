import { COMMUNITY, type CommunitySettings, type EventControls } from "@/domain/types";
import { appStore } from "@/store/app-store";

export const communityActions = {
  /** The defaults of the events belong to the group that gathers everyone. */
  saveSettings: (settings: CommunitySettings, controls: EventControls) =>
    appStore.set((s) => ({
      settings,
      groups: { ...s.groups, [COMMUNITY]: { ...s.groups[COMMUNITY]!, controls } },
    })),
};
