import { changeAccesses } from "@/domain/access";
import { addMembers, changeParticipation, removeMember, type Participation } from "@/domain/groups";
import { everyoneOf } from "@/domain/people";
import type { AccessKey, GroupGrants, GroupId, GroupMap, GroupState } from "@/domain/types";
import { appStore } from "@/store/app-store";

const change = (apply: (groups: GroupMap, everyone: string[], now: Date) => GroupMap) =>
  appStore.set((s, now) => ({ groups: apply(s.groups, everyoneOf(s.people), now) }));

const patch = (id: GroupId, values: Partial<GroupState>) =>
  change((all) => ({ ...all, [id]: { ...all[id]!, ...values } }));

export const groupActions = {
  create: (group: GroupState, members: string[]) =>
    change((all, _, now) => addMembers({ ...all, [group.id]: group }, group.id, members, now)),
  archive: (id: GroupId) => patch(id, { archived: true }),
  restore: (id: GroupId) => patch(id, { archived: undefined }),

  saveProfile: (
    id: GroupId,
    profile: Pick<GroupState, "name" | "description" | "icon" | "color" | "whatsapp">,
  ) => patch(id, profile),
  saveControls: (id: GroupId, controls: GroupState["controls"]) => patch(id, { controls }),
  saveParticipation: (id: GroupId, participation: Participation) =>
    change((all, everyone, now) => changeParticipation(all, id, participation, everyone, now)),
  saveAccesses: (id: GroupId, accesses: AccessKey[], grants: GroupGrants) =>
    change((all, everyone, now) => {
      const next = changeAccesses(all, id, accesses, everyone, now);
      return { ...next, [id]: { ...next[id]!, grants } };
    }),

  /** The person using the app enters or leaves by themself. */
  join: (id: GroupId) => change((all, _, now) => addMembers(all, id, [appStore.get().viewer], now)),
  leave: (id: GroupId) =>
    change((all, everyone) => removeMember(all, id, appStore.get().viewer, everyone)),

  addMembers: (id: GroupId, people: string[]) =>
    change((all, _, now) => addMembers(all, id, people, now)),
  removeMember: (id: GroupId, person: string) =>
    change((all, everyone) => removeMember(all, id, person, everyone)),
  saveRole: (id: GroupId, role: "admins" | "responsibles", people: string[]) =>
    patch(id, { [role]: people }),
};
