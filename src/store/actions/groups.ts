import { changeAccesses } from "@/domain/access";
import { addMembers, changeParticipation, removeMember, type Participation } from "@/domain/groups";
import { everyoneOf } from "@/domain/people";
import type { AccessKey, GroupGrants, GroupId, GroupMap, GroupState } from "@/domain/types";
import { appStore } from "@/store/app-store";

const change = (apply: (groups: GroupMap, everyone: string[]) => GroupMap) =>
  appStore.set((s) => ({ groups: apply(s.groups, everyoneOf(s.people)) }));

const patch = (id: GroupId, values: Partial<GroupState>) =>
  change((all) => ({ ...all, [id]: { ...all[id]!, ...values } }));

export const groupActions = {
  create: (group: GroupState) => change((all) => ({ ...all, [group.id]: group })),
  archive: (id: GroupId) => patch(id, { archived: true }),
  restore: (id: GroupId) => patch(id, { archived: undefined }),

  saveProfile: (
    id: GroupId,
    profile: Pick<GroupState, "name" | "description" | "icon" | "color" | "whatsapp">,
  ) => patch(id, profile),
  saveControls: (id: GroupId, controls: GroupState["controls"]) => patch(id, { controls }),
  saveParticipation: (id: GroupId, participation: Participation) =>
    change((all, everyone) => changeParticipation(all, id, participation, everyone)),
  saveAccesses: (id: GroupId, accesses: AccessKey[], grants: GroupGrants) =>
    change((all, everyone) => {
      const next = changeAccesses(all, id, accesses, everyone);
      return { ...next, [id]: { ...next[id]!, grants } };
    }),

  /** The person using the app enters or leaves by themself. */
  join: (id: GroupId) => change((all) => addMembers(all, id, [appStore.get().viewer])),
  leave: (id: GroupId) =>
    change((all, everyone) => removeMember(all, id, appStore.get().viewer, everyone)),

  addMembers: (id: GroupId, people: string[]) => change((all) => addMembers(all, id, people)),
  removeMember: (id: GroupId, person: string) =>
    change((all, everyone) => removeMember(all, id, person, everyone)),
  saveRole: (id: GroupId, role: "admins" | "responsibles", people: string[]) =>
    patch(id, { [role]: people }),
};
