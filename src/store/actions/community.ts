import { COMMUNITY, type CommunitySettings, type GroupState } from "@/domain/types";
import { appStore } from "@/store/app-store";

/** What belongs to the group that gathers everyone, but is changed as part of the community. */
type Everyone = Pick<GroupState, "controls" | "description" | "whatsapp" | "responsibles">;

export const communityActions = {
  saveSettings: (settings: CommunitySettings, everyone: Everyone) =>
    appStore.set((s) => ({
      settings,
      groups: { ...s.groups, [COMMUNITY]: { ...s.groups[COMMUNITY]!, ...everyone } },
    })),
};
