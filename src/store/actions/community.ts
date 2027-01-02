import { COMMUNITY, type CommunitySettings, type GroupState } from "@/domain/types";
import { appStore } from "@/store/app-store";

/** What belongs to the group that gathers everyone, but is changed as part of the community. */
type Everyone = Pick<GroupState, "controls" | "description" | "whatsapp" | "responsibles">;

export const communityActions = {
  /** Each resource saves its own part, from its own screen. */
  saveSettings: (settings: Partial<CommunitySettings>, everyone: Partial<Everyone> = {}) =>
    appStore.set((s) => ({
      settings: { ...s.settings, ...settings },
      groups: { ...s.groups, [COMMUNITY]: { ...s.groups[COMMUNITY]!, ...everyone } },
    })),
};
